import { useState, useRef, useEffect } from "react";
import { useAGUI } from "./hooks/useAGUI";

const BACKENDS = {
  ADK: { url: "http://localhost:8001", label: "Google ADK",    color: "#4285F4" },
  MAF: { url: "http://localhost:8002", label: "Microsoft MAF", color: "#00A4EF" },
};

const SUGGESTIONS = [
  { icon: "📋", text: "Analyze this JD: Senior React Developer with 5 years experience" },
  { icon: "👤", text: "Screen candidate: John has React, Python, AWS skills, 4 years exp" },
  { icon: "📅", text: "Schedule interview for Sarah for the Frontend Lead role" },
  { icon: "🔍", text: "Find best candidate for a Node.js backend role" },
];

const grad = "linear-gradient(135deg, #6d28d9 0%, #db2777 100%)";

function BackendSwitcher({ active, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8,
                  background: "#f3e8ff", borderRadius: 24, padding: "4px 6px",
                  border: "1px solid #e9d5ff" }}>
      {Object.entries(BACKENDS).map(([key, b]) => (
        <button key={key} onClick={() => onChange(key)} style={{
          padding: "6px 16px", borderRadius: 20, border: "none",
          background: active === key ? grad : "transparent",
          color: active === key ? "#fff" : "#7c3aed",
          fontSize: 12, fontWeight: 700, cursor: "pointer",
          transition: "all 0.25s",
        }}>{b.label}</button>
      ))}
    </div>
  );
}

function EventDashboard({ events }) {
  const bottomRef = useRef(null);
  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), [events]);

  const colors = {
    run_started:          "#10b981",
    tool_call_start:      "#f59e0b",
    tool_call_end:        "#3b82f6",
    text_message_content: "#8b5cf6",
    run_finished:         "#db2777",
  };

  return (
    <div style={{ width: 260, background: "#1e1b2e",
                  borderLeft: "1px solid #3b0764",
                  display: "flex", flexDirection: "column", flexShrink: 0 }}>
      <div style={{ padding: "14px 16px", borderBottom: "1px solid #3b0764",
                    background: grad }}>
        <p style={{ color: "#fff", fontSize: 13, fontWeight: 700, margin: 0 }}>
          ⚡ AG-UI Live Events
        </p>
        <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 10,
                    fontFamily: "monospace", margin: "2px 0 0" }}>
          {events.length} events fired
        </p>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: 12,
                    display: "flex", flexDirection: "column", gap: 6 }}>
        {events.length === 0 ? (
          <p style={{ color: "#4c1d95", fontSize: 11, fontFamily: "monospace",
                      textAlign: "center", marginTop: 20 }}>
            Waiting for events...
          </p>
        ) : events.map((ev, i) => (
          <div key={i} style={{
            background: "#2d1f4e",
            border: `1px solid ${colors[ev.type] || "#6d28d9"}30`,
            borderLeft: `3px solid ${colors[ev.type] || "#6d28d9"}`,
            borderRadius: 8, padding: "7px 10px" }}>
            <p style={{ color: colors[ev.type] || "#c4b5fd", fontSize: 10,
                        fontFamily: "monospace", fontWeight: 700, margin: 0 }}>
              {ev.type}
            </p>
            {ev.agent && (
              <p style={{ color: "#a78bfa", fontSize: 9,
                          margin: "2px 0 0", fontFamily: "monospace" }}>
                → {ev.agent}
              </p>
            )}
            <p style={{ color: "#64748b", fontSize: 9,
                        margin: "2px 0 0", fontFamily: "monospace" }}>
              {ev.time}
            </p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function ToolBadge({ toolStatus }) {
  if (!toolStatus) return null;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8,
                  background: toolStatus.loading ? "#fdf4ff" : "#f0fdf4",
                  border: `1px solid ${toolStatus.loading ? "#e879f9" : "#bbf7d0"}`,
                  borderRadius: 12, padding: "8px 14px", marginBottom: 12 }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%",
                    background: toolStatus.loading ? "#c026d3" : "#10b981",
                    animation: toolStatus.loading ? "pulse 1s infinite" : "none" }} />
      <span style={{ fontSize: 12, color: toolStatus.loading ? "#6b21a8" : "#065f46",
                     fontFamily: "monospace", fontWeight: 500 }}>
        {toolStatus.loading
          ? `⚙️ ${toolStatus.agent} running...`
          : `✅ ${toolStatus.agent} done`}
      </span>
    </div>
  );
}

function VoiceButton({ onResult, disabled }) {
  const [listening, setListening] = useState(false);

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert("Voice not supported. Please use Chrome.");
    const rec = new SR();
    rec.lang = "en-US";
    rec.onstart  = () => setListening(true);
    rec.onend    = () => setListening(false);
    rec.onresult = (e) => onResult(e.results[0][0].transcript);
    rec.start();
  };

  return (
    <button onClick={startListening} disabled={disabled} style={{
      width: 42, height: 42, borderRadius: "50%", border: "none",
      background: listening ? "#db2777" : "#f3e8ff",
      color: listening ? "#fff" : "#7c3aed",
      fontSize: 18, cursor: "pointer", flexShrink: 0,
      transition: "all 0.2s",
      animation: listening ? "pulse 1s infinite" : "none",
    }}>🎤</button>
  );
}

export default function App() {
  const [activeBackend, setActiveBackend] = useState("ADK");
  const [input, setInput]                 = useState("");
  const [inputFocused, setInputFocused]   = useState(false);
  const bottomRef                         = useRef(null);

  const { messages, streaming, toolStatus,
          events, showTyping, sendMessage } = useAGUI(BACKENDS[activeBackend].url);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, showTyping]);

  const handleSend = () => { sendMessage(input); setInput(""); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; }
        @keyframes msgIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        ::-webkit-scrollbar { width:4px; height:4px; }
        ::-webkit-scrollbar-thumb { background:#e9d5ff; border-radius:4px; }
        input:focus { outline:none; }
        input::placeholder { color:#c4b5fd; }
      `}</style>

      <div style={{ display: "flex", height: "100vh", overflow: "hidden",
                    fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

        {/* Sidebar */}
        <aside style={{ width: 220, background: grad, display: "flex",
                        flexDirection: "column", color: "#fff", flexShrink: 0 }}>
          <div style={{ padding: "22px 16px", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center",
                          gap: 10, marginBottom: 32 }}>
              <div style={{ background: "#fff", borderRadius: 10, padding: 7,
                            fontSize: 20, display: "flex" }}>🧑‍💼</div>
              <div>
                <span style={{ fontWeight: 800, fontSize: 17, display: "block" }}>
                  RecruitIQ
                </span>
                <span style={{ fontSize: 10, opacity: 0.7, fontFamily: "monospace" }}>
                  AG-UI · MAF · ADK
                </span>
              </div>
            </div>

            <p style={{ fontSize: 10, textTransform: "uppercase",
                        letterSpacing: "0.1em", opacity: 0.6,
                        fontWeight: 700, marginBottom: 10 }}>Active Backend</p>
            <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 12,
                          padding: "10px 14px", marginBottom: 24 }}>
              <p style={{ fontSize: 13, fontWeight: 700 }}>
                {BACKENDS[activeBackend].label}
              </p>
              <p style={{ fontSize: 10, opacity: 0.7, fontFamily: "monospace" }}>
                {BACKENDS[activeBackend].url}
              </p>
            </div>

            <p style={{ fontSize: 10, textTransform: "uppercase",
                        letterSpacing: "0.1em", opacity: 0.6,
                        fontWeight: 700, marginBottom: 10 }}>Sub-Agents</p>
            {[
              { icon: "📋", name: "JD Analyzer",  desc: "Parses job descriptions" },
              { icon: "👤", name: "Screener",      desc: "Scores candidates" },
              { icon: "📅", name: "Scheduler",     desc: "Books interviews" },
            ].map(a => (
              <div key={a.name} style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "7px 8px", borderRadius: 10, marginBottom: 4,
                background: "rgba(255,255,255,0.08)" }}>
                <span style={{ fontSize: 16 }}>{a.icon}</span>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700 }}>{a.name}</p>
                  <p style={{ fontSize: 9, opacity: 0.6 }}>{a.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ padding: 14, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%",
                            background: "#4ade80",
                            animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: 11, fontWeight: 600 }}>
                Both Backends Online
              </span>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main style={{ flex: 1, display: "flex", flexDirection: "column",
                       height: "100vh", overflow: "hidden",
                       background: "#faf5ff", minWidth: 0 }}>

          {/* Header */}
          <header style={{ height: 64, background: "#fff",
                           borderBottom: "1px solid #f3e8ff",
                           display: "flex", alignItems: "center",
                           justifyContent: "space-between",
                           padding: "0 24px", flexShrink: 0 }}>
            <div>
              <h1 style={{ color: "#6d28d9", fontWeight: 800, fontSize: 16 }}>
                RecruitIQ Assistant
              </h1>
              <p style={{ fontSize: 10, color: "#a78bfa", fontFamily: "monospace" }}>
                Powered by AG-UI Protocol
              </p>
            </div>
            <BackendSwitcher active={activeBackend} onChange={setActiveBackend} />
          </header>

          <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

            {/* Chat */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column",
                          overflow: "hidden" }}>
              <div style={{ flex: 1, overflowY: "auto", padding: "24px 24px 0" }}>

                {/* Empty state */}
                {messages.length === 0 && (
                  <div style={{ display: "flex", flexDirection: "column",
                                alignItems: "center", justifyContent: "center",
                                minHeight: 300, gap: 16 }}>
                    <div style={{ fontSize: 52 }}>🧑‍💼</div>
                    <p style={{ fontSize: 16, fontWeight: 700, color: "#7c3aed" }}>
                      RecruitIQ is ready
                    </p>
                    <p style={{ fontSize: 13, color: "#a78bfa" }}>
                      Analyze JDs · Screen Candidates · Schedule Interviews
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8,
                                  justifyContent: "center", marginTop: 8 }}>
                      {SUGGESTIONS.map((s, i) => (
                        <button key={i} onClick={() => sendMessage(s.text)} style={{
                          background: "#fff", border: "1px solid #e9d5ff",
                          borderRadius: 20, padding: "8px 16px",
                          fontSize: 12, color: "#7c3aed", cursor: "pointer",
                          display: "flex", alignItems: "center", gap: 6 }}>
                          <span>{s.icon}</span>{s.text.substring(0, 38)}...
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Messages */}
                {messages.map((msg, i) => (
                  <div key={i} style={{
                    display: "flex", marginBottom: 20,
                    justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                    animation: "msgIn 0.35s ease both",
                    gap: 10, alignItems: "flex-end" }}>
                    {msg.role === "assistant" && (
                      <div style={{ width: 34, height: 34, borderRadius: "50%",
                                    background: grad, display: "flex",
                                    alignItems: "center", justifyContent: "center",
                                    fontSize: 16, flexShrink: 0 }}>🧑‍💼</div>
                    )}
                    <div style={{
                      maxWidth: "75%", padding: "12px 16px",
                      borderRadius: msg.role === "user"
                        ? "20px 20px 4px 20px" : "0 20px 20px 20px",
                      background: msg.role === "user" ? grad : "#fff",
                      color: msg.role === "user" ? "#fff" : "#1e293b",
                      fontSize: 14, lineHeight: 1.7,
                      border: msg.role === "assistant" ? "1px solid #f3e8ff" : "none",
                      boxShadow: msg.role === "user"
                        ? "0 8px 24px rgba(109,40,217,0.25)"
                        : "0 4px 16px rgba(109,40,217,0.07)",
                      whiteSpace: "pre-wrap" }}>
                      {msg.content}
                      {streaming && i === messages.length - 1
                       && msg.role === "assistant" && (
                        <span style={{ display: "inline-block", width: 2, height: 14,
                                       background: "#7c3aed", marginLeft: 3,
                                       animation: "blink 0.8s infinite",
                                       verticalAlign: "middle" }} />
                      )}
                    </div>
                    {msg.role === "user" && (
                      <div style={{ width: 34, height: 34, borderRadius: "50%",
                                    background: "linear-gradient(135deg,#ede9fe,#fce7f3)",
                                    display: "flex", alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 16, flexShrink: 0 }}>👤</div>
                    )}
                  </div>
                ))}

                {/* Typing dots */}
                {showTyping && (
                  <div style={{ display: "flex", gap: 5, padding: "12px 16px",
                                background: "#fff", borderRadius: "0 18px 18px 18px",
                                width: "fit-content", marginBottom: 14,
                                border: "1px solid #f3e8ff" }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{ width: 7, height: 7, borderRadius: "50%",
                                            background: "#c084fc",
                                            animation: "bounce 1.2s infinite ease-in-out",
                                            animationDelay: `${i * 0.18}s` }} />
                    ))}
                  </div>
                )}

                <ToolBadge toolStatus={toolStatus} />
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div style={{ padding: "16px 24px", background: "#fff",
                            borderTop: "1px solid #f3e8ff", flexShrink: 0 }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: 10,
                  background: "#faf5ff",
                  border: `2px solid ${inputFocused ? "#7c3aed" : "#e9d5ff"}`,
                  borderRadius: 16, padding: "6px 6px 6px 16px",
                  transition: "border-color 0.2s",
                  boxShadow: inputFocused
                    ? "0 0 0 4px rgba(124,58,237,0.10)" : "none" }}>
                  <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleSend()}
                    onFocus={() => setInputFocused(true)}
                    onBlur={() => setInputFocused(false)}
                    disabled={streaming}
                    placeholder="Analyze a JD, screen a candidate, schedule interview..."
                    style={{ flex: 1, background: "transparent", border: "none",
                             color: "#4c1d95", fontSize: 14,
                             fontFamily: "inherit", padding: "10px 0" }}
                  />
                  <VoiceButton onResult={(text) => sendMessage(text)}
                               disabled={streaming} />
                  <button onClick={handleSend} disabled={streaming} style={{
                    padding: "11px 20px", borderRadius: 12,
                    background: streaming ? "#e2e8f0" : grad,
                    border: "none", cursor: streaming ? "not-allowed" : "pointer",
                    color: streaming ? "#94a3b8" : "#fff",
                    fontSize: 13, fontWeight: 700, fontFamily: "inherit",
                    transition: "all 0.2s", flexShrink: 0,
                    boxShadow: streaming ? "none" : "0 4px 16px rgba(109,40,217,0.30)" }}>
                    {streaming ? "⏳" : "Send →"}
                  </button>
                </div>
              </div>
            </div>

            {/* Event Dashboard */}
            <EventDashboard events={events} />
          </div>
        </main>
      </div>
    </>
  );
}