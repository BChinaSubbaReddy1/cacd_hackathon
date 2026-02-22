import React, { useState } from "react";
import { getChatResponse } from "../services/geminiService";

const ChatBox = ({ title }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    const newMessages = [...messages, { role: "user", text: input }];
    setMessages(newMessages);
    setInput("");

    const botReply = await getChatResponse(input);
    setMessages([...newMessages, { role: "bot", text: botReply }]);
  };

  return (
    <div style={{ background: '#222', color: '#fff', padding: '10px', borderRadius: '8px' }}>
      <h3>{title}</h3>
      <div style={{ height: '300px', overflowY: 'auto', border: '1px solid #444', marginBottom: '10px' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ textAlign: m.role === 'user' ? 'right' : 'left', margin: '5px' }}>
            <span style={{ background: m.role === 'user' ? '#007bff' : '#444', padding: '5px', borderRadius: '5px' }}>
              {m.text}
            </span>
          </div>
        ))}
      </div>
      <input 
        style={{ width: '70%', padding: '5px' }}
        value={input} 
        onChange={(e) => setInput(e.target.value)} 
        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
};

export default ChatBox; // THIS LINE IS REQUIRED