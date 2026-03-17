import { useState, useRef } from "react";

export function useAGUI(backendUrl) {
  const [messages, setMessages]     = useState([]);
  const [streaming, setStreaming]   = useState(false);
  const [toolStatus, setToolStatus] = useState(null);
  const [events, setEvents]         = useState([]);
  const [showTyping, setShowTyping] = useState(false);

  const addEvent = (ev) =>
    setEvents(prev => [...prev, { ...ev, time: new Date().toLocaleTimeString() }]);

  const sendMessage = async (text) => {
    if (!text.trim() || streaming) return;

    const userMsg = { role: "user", content: text };
    const history = [...messages, userMsg];
    setMessages([...history, { role: "assistant", content: "" }]);
    setStreaming(true);
    setShowTyping(true);
    setToolStatus(null);
    setEvents([]);

    let assistantText = "";

    try {
      const res = await fetch(`${backendUrl}/agent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);

        for (const line of chunk.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          const ev = JSON.parse(line.replace("data: ", ""));
          addEvent(ev);

          switch (ev.type) {
            case "run_started":
              setShowTyping(false);
              break;
            case "tool_call_start":
              setShowTyping(false);
              setToolStatus({ name: ev.tool_call_name, agent: ev.agent, loading: true });
              break;
            case "tool_call_end":
              setToolStatus(prev => ({ ...prev, loading: false, result: ev.result }));
              break;
            case "text_message_content":
              setShowTyping(false);
              assistantText += ev.delta;
              setMessages([...history, { role: "assistant", content: assistantText }]);
              break;
            case "run_finished":
              setStreaming(false);
              setShowTyping(false);
              setToolStatus(null);
              break;
          }
        }
      }
    } catch (err) {
      console.error(err);
      setStreaming(false);
      setShowTyping(false);
    }
  };

  return { messages, streaming, toolStatus, events, showTyping, sendMessage };
}