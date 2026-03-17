import json
import asyncio

async def emit_run_started():
    yield f"data: {json.dumps({'type': 'run_started'})}\n\n"
    await asyncio.sleep(0)

async def emit_tool_call_start(tool_name: str, agent_name: str):
    yield f"data: {json.dumps({'type': 'tool_call_start', 'tool_call_name': tool_name, 'agent': agent_name})}\n\n"
    await asyncio.sleep(0)

async def emit_tool_call_end(tool_name: str, result: dict):
    yield f"data: {json.dumps({'type': 'tool_call_end', 'tool_call_name': tool_name, 'result': result})}\n\n"
    await asyncio.sleep(0)

async def emit_text_chunk(delta: str):
    yield f"data: {json.dumps({'type': 'text_message_content', 'delta': delta})}\n\n"
    await asyncio.sleep(0)

async def emit_run_finished():
    yield f"data: {json.dumps({'type': 'run_finished'})}\n\n"
    await asyncio.sleep(0)