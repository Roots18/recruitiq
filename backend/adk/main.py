import os
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from shared.models import AgentRequest
from adk.coordinator import run_coordinator

load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))

app = FastAPI(title="RecruitIQ - ADK Backend")
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

@app.post("/agent")
async def agent_endpoint(request: AgentRequest):
    messages = [m.dict() for m in request.messages]
    return StreamingResponse(
        run_coordinator(messages),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    )

@app.get("/health")
def health():
    return {"status": "ok", "backend": "ADK"}