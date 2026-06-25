import { useEffect, useRef, useState } from "react";

import ChatInput from "./ChatInput.jsx";
import MessageBubble from "./MessageBubble.jsx";
import { askTourismQuestion } from "../services/api.js";

export default function ChatArea({ selectedDoc, onStatusChange, clearToken }) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, isLoading]);

  useEffect(() => {
    setMessages([]);
    setError("");
    setIsLoading(false);
  }, [clearToken]);

  const addMessage = (message) => {
    setMessages((prev) => [...prev, message]);
  };

  const handleSend = async (question) => {
    if (!question.trim() || isLoading) {
      return;
    }

    addMessage({
      id: `user-${Date.now()}`,
      role: "user",
      text: question.trim(),
    });

    setIsLoading(true);
    setError("");

    try {
      const response = await askTourismQuestion(question);
      const fallbackSource = Array.isArray(response.sources)
        ? response.sources[0]
        : response.source;

      addMessage({
        id: `bot-${Date.now()}`,
        role: "bot",
        text: response.answer || "No relevant tourism information found.",
        source: fallbackSource || selectedDoc,
      });
      onStatusChange("Connected");
    } catch (err) {
      setError("Backend is not reachable. Please start the FastAPI server.");
      addMessage({
        id: `error-${Date.now()}`,
        role: "system",
        text: "Sorry, something went wrong while contacting the server.",
      });
      onStatusChange("Offline");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="chat-area">
      <div className="message-list">
        {messages.length === 0 ? (
          <div className="empty-state">
            <h3>Welcome to your tourism assistant</h3>
            <p>Ask a question to start chatting about travel and tourism.</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))
        )}

        {isLoading ? (
          <MessageBubble
            message={{ role: "bot", text: "" }}
            isLoading
          />
        ) : null}
        <div ref={bottomRef} />
      </div>

      {error ? <div className="error-card">{error}</div> : null}

      <ChatInput onSend={handleSend} isLoading={isLoading} />
    </section>
  );
}
