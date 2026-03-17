import os
import sys
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"))

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from groq import Groq
from shared.ag_ui_emitter import (emit_run_started, emit_tool_call_start,
                                   emit_tool_call_end, emit_text_chunk,
                                   emit_run_finished)
from adk.agents.jd_analyzer import analyze_jd
from adk.agents.screener import screen_candidate
from adk.agents.scheduler import schedule_interview

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

async def run_coordinator(messages: list):
    last_message = messages[-1]["content"]
    last_lower = last_message.lower()
    tool_results = {}

    needs_jd = any(w in last_lower for w in
                   ["job", "role", "position", "jd", "description", "hiring", "developer", "engineer"])
    needs_screen = any(w in last_lower for w in
                       ["candidate", "screen", "resume", "cv", "skills", "score", "experience"])
    needs_schedule = any(w in last_lower for w in
                         ["schedule", "interview", "slot", "invite", "meeting"])

    async for chunk in emit_run_started():
        yield chunk

    if needs_jd:
        async for chunk in emit_tool_call_start("analyze_jd", "JD Analyzer Agent [ADK]"):
            yield chunk
        result = await analyze_jd(last_message)
        tool_results["jd_analysis"] = result
        async for chunk in emit_tool_call_end("analyze_jd", result):
            yield chunk

    if needs_screen:
        required = tool_results.get("jd_analysis", {}).get(
                   "extracted_skills", ["Python", "React", "Communication"])
        async for chunk in emit_tool_call_start("screen_candidate",
                                                 "Candidate Screener Agent [ADK]"):
            yield chunk
        result = await screen_candidate(last_message, required)
        tool_results["screening"] = result
        async for chunk in emit_tool_call_end("screen_candidate", result):
            yield chunk

    if needs_schedule:
        async for chunk in emit_tool_call_start("schedule_interview",
                                                 "Interview Scheduler Agent [ADK]"):
            yield chunk
        result = await schedule_interview("Candidate", "the role")
        tool_results["schedule"] = result
        async for chunk in emit_tool_call_end("schedule_interview", result):
            yield chunk

    context = f"""You are RecruitIQ, an AI recruitment assistant powered by Google ADK.
Tool results available: {tool_results}
Answer the user's recruitment question helpfully and clearly."""

    try:
        stream = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": context},
                {"role": "user", "content": last_message}
            ],
            stream=True,
            max_tokens=1024,
        )

        for chunk in stream:
            if chunk.choices and len(chunk.choices) > 0:
                delta = chunk.choices[0].delta.content
                if delta is not None and delta != "":
                    async for event in emit_text_chunk(delta):
                        yield event

    except Exception as e:
        async for event in emit_text_chunk(f"Error: {str(e)}"):
            yield event

    async for chunk in emit_run_finished():
        yield chunk