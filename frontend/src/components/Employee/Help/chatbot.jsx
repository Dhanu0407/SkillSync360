import React, { useState, useEffect, useRef } from "react";
import "./Chatbot.css";
import robotImg from "../../../assets/ai-chat-robot.png";

const Chatbot = ({ faqs = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "👋 Hi! I’m RoboHelp. What’s your name?" }
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [theme, setTheme] = useState("light");
  const messagesEndRef = useRef(null);

  const toggleChat = () => setIsOpen(!isOpen);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = { sender: "user", text: input, time: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    setTimeout(() => {
      let botReply;

      if (messages.length === 1) {
        botReply = {
          sender: "bot",
          text: `Nice to meet you, <b>${input}</b>! 🤝 How can I help?`,
        };
      } else {
        const found = faqs.find((faq) =>
          input.toLowerCase().includes(faq.question.toLowerCase().split(" ")[0])
        );

        botReply = {
          sender: "bot",
          text: found
            ? found.answer
            : "🤔 Hmm, I don’t know that yet. Check the FAQ section or try rephrasing.",
        };
      }

      setMessages((prev) => [...prev, botReply]);
      setTyping(false);

      // Notification sound
      const audio = new Audio("/sounds/notify.mp3");
      audio.play().catch(() => { });
    }, 1200);
  };

  const copyMessage = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard ✅");
  };

  return (
    <div className={`chatbot-wrapper ${theme}`}>
      {/* Robot */}
      <div
        className={`robot-wrapper ${typing ? "talking" : ""}`}
        onClick={toggleChat}
      >
        <div className="robot">
          <img src={robotImg} alt="Chatbot Robot" className="robot-img" />
          <div className="glow"></div>
        </div>
      </div>

      {!isOpen && <div className="chat-launcher-label">Chat with us 👋</div>}

      

      {/* Chatbox */}
      {isOpen && (
        <div className="chatbot-box enhanced">
          <div className="chatbot-header">
            <span>🤖 Help</span>
            <div className="header-actions">
              <button
                className="close-chat"
                title="Close"
                onClick={toggleChat}
                style={{ marginLeft: 8 }}
              >
                ✖
              </button>
            </div>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`chat-msg ${msg.sender === "user" ? "user" : "bot"}`}
              >
                {msg.sender === "bot" && <div className="avatar">🤖</div>}

                <div className="msg-bubble">
                  <div
                    className="msg-text"
                    dangerouslySetInnerHTML={{ __html: msg.text }}
                  />
                  <div className="msg-footer">
                    <span className="msg-time">
                      {msg.time &&
                        new Date(msg.time).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                    </span>

                    {msg.sender === "user" && (
                      <span className="msg-status">✔✔</span>
                    )}

                    {msg.sender === "bot" && (
                      <div className="msg-actions">
                        <button onClick={() => copyMessage(msg.text)}>📋</button>
                        <button>👍</button>
                        <button>❤️</button>
                      </div>
                    )}
                  </div>
                </div>

                {msg.sender === "user" && <div className="avatar">🧑</div>}
              </div>
            ))}

            {typing && (
              <div className="chat-msg bot">
                <div className="avatar">🤖</div>
                <div className="msg-bubble typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>


          <div className="chatbot-input">
            <input
              type="text"
              className="chatbot-input-field"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <button className="send-btn" onClick={handleSend}>➤</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
