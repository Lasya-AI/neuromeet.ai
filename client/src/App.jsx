import { useState } from "react";
import Login from "./components/Login";
import VoiceAssistant from "./components/VoiceAssistant";

export default function App() {
  const [user, setUser] = useState(null); // ❌ removed localStorage

  return (
    <>
      {!user ? (
        <Login onLogin={(name) => setUser(name)} />
      ) : (
        <VoiceAssistant username={user} onLogout={() => setUser(null)} />
      )}
    </>
  );
}