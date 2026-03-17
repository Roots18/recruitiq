# RecruitIQ — AG-UI Powered HR Assistant

An AI recruitment assistant built to demonstrate the **AG-UI Protocol** working with both **Microsoft MAF** and **Google ADK** backends interchangeably.

## Features
- Switch between MAF and ADK backends live
- Multi-agent system (JD Analyzer, Screener, Scheduler)
- Real-time AG-UI event dashboard
- Voice input support
- Built with React + FastAPI + Groq LLM

## Tech Stack
| Layer | Technology |
|---|---|
| Protocol | AG-UI (CopilotKit) |
| Frontend | React + Vite |
| MAF Backend | FastAPI + Agent Registry Pattern |
| ADK Backend | FastAPI + Sequential Delegation |
| AI Model | Groq llama-3.3-70b-versatile |
| Streaming | SSE (Server-Sent Events) |
| Voice | Web Speech API |

## How to Run

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install fastapi uvicorn python-dotenv pydantic sse-starlette groq

# Create .env file
echo GROQ_API_KEY=your_key_here > .env

# Terminal 1 - ADK Backend
uvicorn adk.main:app --reload --port 8001

# Terminal 2 - MAF Backend
uvicorn maf.main:app --reload --port 8002
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## AG-UI Events
```
run_started → tool_call_start → tool_call_end → text_message_content → run_finished
```

## Project Structure
```
recruitiq/
├── backend/
│   ├── shared/          # AG-UI emitter + models
│   ├── adk/             # Google ADK backend
│   │   └── agents/      # JD Analyzer, Screener, Scheduler
│   └── maf/             # Microsoft MAF backend
│       └── agents/      # JD Analyzer, Screener, Scheduler
└── frontend/
    └── src/
        ├── App.jsx
        └── hooks/useAGUI.js
```