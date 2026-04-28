import { useState } from "react";

export default function Login({ onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500">

      <div className="bg-white/20 backdrop-blur-xl p-10 rounded-3xl shadow-2xl w-80 text-center">

        <h1 className="text-3xl font-bold text-white mb-2">
          🚀 NeuroMeet AI
        </h1>

        <p className="text-white/80 mb-6">Smart AI Meeting Assistant</p>

        <input
          type="text"
          placeholder="Enter Name"
          className="w-full p-3 mb-3 rounded-lg text-black"
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Enter Email"
          className="w-full p-3 mb-4 rounded-lg text-black"
          onChange={(e) => setEmail(e.target.value)}
        />

        <button
          onClick={() => name && email && onLogin(name)}
          className="w-full bg-white text-purple-600 font-bold py-2 rounded-lg hover:scale-105 transition"
        >
          Enter
        </button>

      </div>
    </div>
  );
}