"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";

type ChatMessage = {
  sender: "user" | "bot";
  text: string;
};

export default function ChatPage() {
  const [message, setMessage] = useState<string>("");
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const sendMessage = async () => {
    if (!message.trim() || isLoading) return;

    const newChat: ChatMessage[] = [...chat, { sender: "user", text: message }];
    setChat(newChat);
    setMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:8080/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      let data: any = {};
      try {
        data = await res.json();
      } catch (err) {
        console.error("Invalid JSON from backend", err);
        setChat([...newChat, { sender: "bot", text: "Error: Invalid response from server" }]);
        setIsLoading(false);
        return;
      }

      setChat([...newChat, { sender: "bot", text: data.response || "No response" }]);
    } catch (err) {
      console.error(err);
      setChat([...newChat, { sender: "bot", text: "Error: Could not get response." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !isLoading) sendMessage();
  };

  return (
    <div style={{ 
      maxWidth: 600, 
      margin: "0 auto", 
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      height: "100vh",
      background: "#ffffff",
      color: "#333",
      display: "flex",
      flexDirection: "column",
      padding: "20px"
    }}>
      {/* Header */}
      <div style={{
        textAlign: "center",
        marginBottom: "20px",
        padding: "15px",
        background: "#dc143c",
        borderRadius: "12px",
        color: "white"
      }}>
        <h1 style={{ 
          margin: 0, 
          fontSize: "2rem", 
          fontWeight: "700",
        }}>
          BROKU
        </h1>
        <p style={{ 
          margin: "5px 0 0 0", 
          opacity: 0.9,
          fontSize: "0.9rem"
        }}>
          AI Assistant
        </p>
      </div>

      {/* Chat Container */}
      <div style={{
        flex: 1,
        background: "#f8f9fa",
        borderRadius: "12px",
        padding: "20px",
        marginBottom: "15px",
        overflowY: "auto",
        border: "2px solid #e9ecef",
        display: "flex",
        flexDirection: "column",
        gap: "12px"
      }}>
        {chat.length === 0 && (
          <div style={{
            textAlign: "center",
            margin: "auto",
            color: "#6c757d",
            animation: "fadeIn 0.5s ease-in"
          }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>🤖</div>
            <h3 style={{ color: "#dc143c", margin: 0 }}>Hello! I'm BROKU</h3>
            <p>How can I help you today?</p>
          </div>
        )}
        
        {chat.map((c, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: c.sender === "user" ? "flex-end" : "flex-start",
              animation: `fadeIn 0.3s ease-out`
            }}
          >
            <div
              style={{
                background: c.sender === "user" ? "#dc143c" : "#ffffff",
                color: c.sender === "user" ? "#fff" : "#333",
                padding: "12px 16px",
                borderRadius: c.sender === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                maxWidth: "70%",
                border: c.sender === "user" ? "none" : "1px solid #e0e0e0",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                lineHeight: "1.4",
                fontSize: "14px"
              }}
            >
              {c.text}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div style={{
            display: "flex",
            justifyContent: "flex-start",
            animation: "fadeIn 0.3s ease-out"
          }}>
            <div style={{
              background: "#ffffff",
              color: "#333",
              padding: "12px 16px",
              borderRadius: "16px 16px 16px 4px",
              border: "1px solid #e0e0e0",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
            }}>
              <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                <span style={{ color: "#dc143c", marginRight: "8px" }}>BROKU is typing</span>
                <div style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: "#dc143c",
                  animation: "pulse 1.4s ease-in-out infinite both"
                }}></div>
                <div style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: "#dc143c",
                  animation: "pulse 1.4s ease-in-out 0.2s infinite both"
                }}></div>
                <div style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: "#dc143c",
                  animation: "pulse 1.4s ease-in-out 0.4s infinite both"
                }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{ 
        display: "flex", 
        gap: "10px"
      }}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Type your message..."
          disabled={isLoading}
          style={{
            flex: 1,
            padding: "12px 16px",
            borderRadius: "8px",
            border: "2px solid #e0e0e0",
            background: "#ffffff",
            color: "#333",
            fontSize: "14px",
            outline: "none",
            transition: "all 0.2s ease"
          }}
          onFocus={(e) => {
            e.target.style.border = "2px solid #dc143c";
          }}
          onBlur={(e) => {
            e.target.style.border = "2px solid #e0e0e0";
          }}
        />
        <button
          onClick={sendMessage}
          disabled={isLoading || !message.trim()}
          style={{
            padding: "12px 24px",
            borderRadius: "8px",
            border: "none",
            background: isLoading || !message.trim() ? "#ffb3c1" : "#dc143c",
            color: "#ffffff",
            cursor: isLoading || !message.trim() ? "not-allowed" : "pointer",
            fontWeight: "600",
            fontSize: "14px",
            transition: "all 0.2s ease",
            opacity: isLoading || !message.trim() ? 0.6 : 1
          }}
        >
          {isLoading ? "..." : "Send"}
        </button>
      </div>

      {/* Global Styles */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes pulse {
          0%, 80%, 100% {
            transform: scale(0.8);
            opacity: 0.5;
          }
          40% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}