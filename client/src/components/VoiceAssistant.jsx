import { useState, useRef, useEffect } from "react";

export default function VoiceAssistant({ username, onLogout }) {
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [live, setLive] = useState("");
  const [summary, setSummary] = useState("");
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);

  const recogRef = useRef(null);

  const API_URL = "https://neuromeet-ai-1.onrender.com"; // ✅ YOUR WORKING BACKEND

  // 🎤 Speech Recognition Setup
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Speech Recognition not supported in this browser");
      return;
    }

    const r = new SR();
    r.interimResults = true;
    r.continuous = false;

    r.onstart = () => {
      setListening(true);
      setLive("🎤 Listening...");
    };

    r.onresult = (e) => {
      let transcript = "";

      for (let i = 0; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }

      const isFinal = e.results[e.results.length - 1].isFinal;
      setLive(transcript);

      if (isFinal) {
        handleSend(transcript);
        setLive("");
      }
    };

    r.onerror = (e) => {
      console.error("Speech error:", e.error);
      setListening(false);
    };

    r.onend = () => {
      setListening(false);
    };

    recogRef.current = r;
  }, []);

  const toggleMic = () => {
    if (!recogRef.current) return;

    if (listening) recogRef.current.stop();
    else recogRef.current.start();
  };

  // 🚀 SEND MESSAGE (FIXED)
  const handleSend = async (msg) => {
    if (!msg.trim()) return;

    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: msg }),
      });

      const data = await res.json();

      let reply = "⚠️ No response from AI";

      if (data?.reply) {
        reply = data.reply;
      } else if (data?.error) {
        reply = "❌ " + data.error;
      }

      // 🔊 SPEAK RESPONSE (NEW 🔥)
      speak(reply);

      setHistory((prev) => [...prev, { user: msg, bot: reply }]);
    } catch (err) {
      console.error(err);

      setHistory((prev) => [
        ...prev,
        { user: msg, bot: "❌ Backend connection failed" },
      ]);
    }

    setLoading(false);
    setInput("");
  };

  // 🔊 TEXT TO SPEECH (NEW 🔥🔥🔥)
  const speak = (text) => {
    const speech = new SpeechSynthesisUtterance(text);
    speech.rate = 1;
    speech.pitch = 1;
    window.speechSynthesis.speak(speech);
  };

  // 📄 SUMMARY (IMPROVED)
  const generateSummary = () => {
    if (!history.length) return;

    const text = history
      .map((h) => `User: ${h.user}\nAI: ${h.bot}`)
      .join("\n\n");

    setSummary(`📌 Conversation Summary:\n\n${text}`);
  };

  // ⬇ DOWNLOAD
  const downloadChat = () => {
    const text = history
      .map((h) => `User: ${h.user}\nAI: ${h.bot}`)
      .join("\n\n");

    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "neuromeet_chat.txt";
    a.click();
  };

  const clearChat = () => {
    setHistory([]);
    setSummary("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-black to-orange-900 text-white">

      <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl w-full max-w-xl shadow-2xl">

        {/* Header */}
        <div className="flex justify-between mb-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
            🚀 NeuroMeet AI
          </h1>
          <button onClick={onLogout} className="text-red-400 hover:text-red-600">
            Logout
          </button>
        </div>

        <p className="mb-3 text-yellow-300">👋 Welcome {username}</p>

        {/* Mic */}
        <div className="flex justify-center mb-3">
          <button
            onClick={toggleMic}
            className={`px-6 py-2 rounded-full text-white transition ${
              listening
                ? "bg-red-500 animate-pulse"
                : "bg-gradient-to-r from-purple-500 to-orange-500"
            }`}
          >
            {listening ? "Listening..." : "Start 🎤"}
          </button>
        </div>

        {live && <p className="text-yellow-400">{live}</p>}

        {/* Input */}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
          placeholder="Type message..."
          className="w-full p-2 rounded mt-3 text-black"
        />

        {/* Chat */}
        <div className="mt-4 max-h-40 overflow-y-auto">
          {history.map((h, i) => (
            <div key={i} className="mb-2">
              <p className="text-purple-300">🧑 {h.user}</p>
              <p className="text-orange-300">🤖 {h.bot}</p>
            </div>
          ))}
        </div>

        {loading && <p className="text-yellow-400">Thinking...</p>}

        {/* Buttons */}
        <div className="flex gap-2 mt-4">
          <button onClick={generateSummary} className="bg-purple-600 px-3 py-1 rounded">
            Summary
          </button>
          <button onClick={downloadChat} className="bg-green-500 px-3 py-1 rounded">
            Download
          </button>
          <button onClick={clearChat} className="bg-red-500 px-3 py-1 rounded">
            Clear
          </button>
        </div>

        {/* Summary */}
        {summary && (
          <div className="mt-3 bg-white/20 p-2 rounded whitespace-pre-line">
            {summary}
          </div>
        )}
      </div>
    </div>
  );
}