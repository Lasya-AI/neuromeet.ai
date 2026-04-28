import { useState, useRef, useEffect } from "react";

export default function VoiceAssistant({ username, onLogout }) {
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [live, setLive] = useState("");
  const [summary, setSummary] = useState("");
  const [insights, setInsights] = useState([]);
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);

  const recogRef = useRef(null);

  // 🎤 Speech Recognition Setup
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setLive("⚠️ Use Chrome for voice support");
      return;
    }

    const r = new SR();
    r.continuous = false;
    r.interimResults = true;
    r.lang = "en-US";

    r.onstart = () => {
      setListening(true);
      setLive("🎧 Listening...");
    };

    r.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map(r => r[0].transcript)
        .join("");

      const isFinal = e.results[e.results.length - 1].isFinal;
      setLive(transcript);

      if (isFinal) {
        handleSend(transcript);
        setLive("");
      }
    };

    r.onend = () => setListening(false);

    recogRef.current = r;
  }, []);

  const toggleMic = () => {
    if (listening) {
      recogRef.current.stop();
    } else {
      recogRef.current.start();
    }
  };

  // 🧠 Extract insights
  const extractInsights = (text) => {
    const data = [];

    if (text.toLowerCase().includes("deadline"))
      data.push("⚡ Deadline detected");

    if (text.toLowerCase().includes("meeting"))
      data.push("📅 Meeting mentioned");

    if (text.toLowerCase().includes("tomorrow"))
      data.push("⏳ Timeline: Tomorrow");

    return data;
  };

  // 🚀 Send to backend
  const handleSend = async (msg) => {
    if (!msg.trim()) return;

    setLoading(true);

    try {
      const res = await fetch(https://neuromeet-ai-iegn.onrender.com/, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: msg }),
      });

      const data = await res.json();

      const reply = data.reply || "⚠️ No response";

      setHistory(prev => [...prev, { user: msg, bot: reply }]);

      // 🧠 insights update
      const newInsights = extractInsights(msg);
      setInsights(prev => [...new Set([...prev, ...newInsights])]);

      speak(reply);

    } catch (err) {
      setLive("❌ Backend error");
    }

    setLoading(false);
    setInput("");
  };

  // 🔊 Voice reply
  const speak = (msg) => {
    const u = new SpeechSynthesisUtterance(msg);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  // 📌 Smart Summary
  const generateSummary = () => {
    if (!history.length) {
      setSummary("No conversation yet.");
      return;
    }

    const topics = history.map(h => `• ${h.user}`).join("\n");

    setSummary(
      `📌 Smart Meeting Summary\n\n` +
      `Topics Discussed:\n${topics}\n\n` +
      `🧠 Insights:\n${insights.join("\n")}\n\n` +
      `✅ Suggested Actions:\n- Prepare for next steps\n- Review key points`
    );
  };

  // 📥 Download
  const downloadChat = () => {
    const text = history
      .map(h => `User: ${h.user}\nAI: ${h.bot}`)
      .join("\n\n");

    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "meeting-report.txt";
    a.click();
  };

  const clearChat = () => {
    setHistory([]);
    setSummary("");
    setInsights([]);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-purple-900 to-orange-700 p-4">

      <div className="bg-white/10 backdrop-blur-xl p-6 rounded-3xl w-full max-w-xl border border-white/20 shadow-xl">

        <div className="flex justify-between mb-4">
          <h1 className="text-white text-xl font-bold">🚀 NeuroMeet AI</h1>
          <button onClick={onLogout} className="text-red-400">Logout</button>
        </div>

        <p className="text-white mb-2">👋 Welcome {username}</p>
        <p className="text-green-400 mb-4">● Ready</p>

        {/* 🎤 Mic */}
        <div className="flex justify-center mb-3">
          <button
            onClick={toggleMic}
            className={`w-20 h-20 rounded-full text-2xl text-white transition 
            ${listening ? "bg-red-500 animate-pulse" : "bg-gradient-to-r from-purple-500 to-orange-500"}`}
          >
            🎤
          </button>
        </div>

        {/* Live text */}
        {live && <p className="text-yellow-300 text-center mb-2">{live}</p>}

        {/* Input */}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
          placeholder="Type message..."
          className="w-full p-2 rounded mb-3"
        />

        {/* Chat */}
        <div className="max-h-52 overflow-y-auto space-y-2 mb-3">
          {history.map((h, i) => (
            <div key={i}>
              <div className="bg-purple-600 text-white p-2 rounded text-right">{h.user}</div>
              <div className="bg-orange-200 p-2 rounded">{h.bot}</div>
            </div>
          ))}
          {loading && <p className="text-white">🤖 Thinking...</p>}
        </div>

        {/* 🧠 Insights */}
        {insights.length > 0 && (
          <div className="bg-white/10 p-3 rounded mb-3 text-white text-sm">
            <h3 className="font-bold mb-1">🧠 Insights</h3>
            {insights.map((i, idx) => <p key={idx}>{i}</p>)}
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-2 mb-3">
          <button onClick={generateSummary} className="bg-purple-500 text-white px-3 py-1 rounded">
            Summary
          </button>
          <button onClick={downloadChat} className="bg-orange-500 text-white px-3 py-1 rounded">
            Download
          </button>
          <button onClick={clearChat} className="bg-red-500 text-white px-3 py-1 rounded">
            Clear
          </button>
        </div>

        {/* Summary */}
        {summary && (
          <div className="bg-white/20 p-2 rounded text-white text-sm whitespace-pre-line">
            {summary}
          </div>
        )}

      </div>
    </div>
  );
}