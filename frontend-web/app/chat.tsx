// import { useState, useRef, useEffect, KeyboardEvent } from "react";

// type ChatMessage = {
//   sender: "user" | "bot";
//   text: string;
// };

// export default function ChatPage() {
//   const [message, setMessage] = useState<string>("");
//   const [chat, setChat] = useState<ChatMessage[]>([]);
//   const messagesEndRef = useRef<HTMLDivElement | null>(null);

//   // Scroll to bottom whenever chat updates
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [chat]);
// // 
//   // Send message to backend
//   const sendMessage = async () => {
//     if (!message.trim()) return;

//     const newChat: ChatMessage[] = [...chat, { sender: "user", text: message }];
//     setChat(newChat);
//     setMessage("");

//     try {
//       const res = await fetch("http://localhost:8080/api/chat", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ message }),
//       });

//       const data = await res.json();
//       setChat([...newChat, { sender: "bot", text: data.response }]);
//     } catch (err) {
//       console.error(err);
//       setChat([...newChat, { sender: "bot", text: "Error: Could not get response." }]);
//     }
//   };

//   // Allow pressing Enter to send message
//   const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === "Enter") sendMessage();
//   };

//   return (
//     <div style={{ maxWidth: 600, margin: "50px auto", fontFamily: "Arial" }}>
//       <h1 style={{ textAlign: "center" }}>AI Chatbot</h1>
//       <div
//         style={{
//           border: "1px solid #ccc",
//           borderRadius: "8px",
//           padding: "10px",
//           height: "400px",
//           overflowY: "auto",
//           marginBottom: "10px",
//         }}
//       >
//         {chat.map((c, i) => (
//           <div
//             key={i}
//             style={{
//               display: "flex",
//               justifyContent: c.sender === "user" ? "flex-end" : "flex-start",
//               margin: "5px 0",
//             }}
//           >
//             <div
//               style={{
//                 background: c.sender === "user" ? "#007bff" : "#f1f1f1",
//                 color: c.sender === "user" ? "#fff" : "#000",
//                 padding: "8px 12px",
//                 borderRadius: "15px",
//                 maxWidth: "80%",
//               }}
//             >
//               {c.text}
//             </div>
//           </div>
//         ))}
//         <div ref={messagesEndRef} />
//       </div>
//       <div style={{ display: "flex" }}>
//         <input
//           type="text"
//           value={message}
//           onChange={(e) => setMessage(e.target.value)}
//           onKeyDown={handleKeyPress}
//           placeholder="Type a message..."
//           style={{
//             flex: 1,
//             padding: "10px",
//             borderRadius: "5px",
//             border: "1px solid #ccc",
//           }}
//         />
//         <button
//           onClick={sendMessage}
//           style={{
//             marginLeft: "10px",
//             padding: "10px 20px",
//             borderRadius: "5px",
//             border: "none",
//             background: "#007bff",
//             color: "#fff",
//             cursor: "pointer",
//           }}
//         >
//           Send
//         </button>
//       </div>
//     </div>
//   );
// }
