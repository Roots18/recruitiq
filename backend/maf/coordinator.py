import os
import sys
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"))

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from groq import Groq
from shared.ag_ui_emitter import (emit_run_started, emit_tool_call_start,
                                   emit_tool_call_end, emit_text_chunk,
                                   emit_run_finished)
from maf.agents.jd_analyzer import analyze_jd
from maf.agents.screener import screen_candidate
from maf.agents.scheduler import schedule_interview

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

AGENT_REGISTRY = {
    "jd_analyzer": {"fn": analyze_jd,        "name": "JD Analyzer Agent [MAF]"},
    "screener":    {"fn": screen_candidate,   "name": "Candidate Screener Agent [MAF]"},
    "scheduler":   {"fn": schedule_interview, "name": "Interview Scheduler Agent [MAF]"},
}

async def run_coordinator(messages: list):
    last_message = messages[-1]["content"]
    last_lower = last_message.lower()
    tool_results = {}

    async for chunk in emit_run_started():
        yield chunk

    for agent_key, agent_meta in AGENT_REGISTRY.items():
        should_run = False
        args = ()

        if agent_key == "jd_analyzer" and any(
            w in last_lower for w in ["job", "role", "position", "jd", "hiring", "developer", "engineer"]):
            should_run = True
            args = (last_message,)

        elif agent_key == "screener" and any(
            w in last_lower for w in ["candidate", "screen", "resume", "cv", "experience"]):
            should_run = True
            required = tool_results.get("jd_analyzer", {}).get(
                       "extracted_skills", ["Python", "React"])
            args = (last_message, required)

        elif agent_key == "scheduler" and any(
            w in last_lower for w in ["schedule", "interview", "slot", "invite"]):
            should_run = True
            args = ("Candidate", "the role")

        if should_run:
            async for chunk in emit_tool_call_start(agent_key, agent_meta["name"]):
                yield chunk
            result = await agent_meta["fn"](*args)
            tool_results[agent_key] = result
            async for chunk in emit_tool_call_end(agent_key, result):
                yield chunk

    context = f"""You are RecruitIQ powered by Microsoft MAF.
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