import { useEffect, useRef, useState } from "react";

import ChatInput from "./ChatInput.jsx";
import MessageBubble from "./MessageBubble.jsx";
import { askTourismQuestion } from "../services/api.js";

const STARTER_PROMPTS = [
  {
    title: "Explore Gujarat",
    description: "Culture, Rann of Kutch, Gir & heritage highlights",
    prompt: "Can you please tell me about Gujarat?",
  },
  {
    title: "Discover Goa",
    description: "Popular beaches, Old Goa churches & travel tips",
    prompt: "What are the best beaches and heritage sites to visit in Goa?",
  },
  {
    title: "Experience Kerala",
    description: "Backwaters, hill stations & best season to visit",
    prompt: "What are the top places to visit in Kerala and when is the best time to go?",
  },
  {
    title: "Royal Rajasthan",
    description: "Forts, palaces, desert cities & local culture",
    prompt: "Which historical forts and cities should I visit in Rajasthan?",
  },
];

const formatTodayLabel = (isoDate) => {
  const date = isoDate ? new Date(isoDate) : new Date();
  const time = date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
  return `Today ${time}`;
};

export default function ChatArea({
  activeChat,
  activeChatId,
  onEnsureChatId,
  onUpdateMessages,
  selectedDoc,
  onStatusChange,
  draftPrompt,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  const messages = activeChat ? activeChat.messages : [];

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages.length, isLoading]);

  useEffect(() => {
    setError("");
  }, [activeChatId]);

  const handleSend = async (question) => {
    const trimmed = question.trim();
    if (!trimmed || isLoading) {
      return;
    }

    const chatId = activeChatId || `chat-${Date.now()}`;
    if (!activeChatId) {
      onEnsureChatId(chatId);
    }

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    onUpdateMessages(chatId, (prev) => [...prev, userMessage], trimmed);
    setIsLoading(true);
    setError("");

    try {
      const response = await askTourismQuestion(trimmed);
      const fallbackSource = Array.isArray(response.sources)
        ? response.sources[0]
        : response.source;

      onUpdateMessages(
        chatId,
        (prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            role: "bot",
            text: response.answer || "No relevant tourism information found.",
            source: fallbackSource || selectedDoc,
          },
        ],
        trimmed
      );
      onStatusChange("Connected");
    } catch {
      setError("Backend is not reachable. Please start the FastAPI server.");
      onUpdateMessages(
        chatId,
        (prev) => [
          ...prev,
          {
            id: `error-${Date.now()}`,
            role: "system",
            text: "Sorry, something went wrong while contacting the server.",
          },
        ],
        trimmed
      );
      onStatusChange("Offline");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="chat-area">
      <div className="message-list">
        <div className="message-list-inner">
          {messages.length === 0 ? (
            <div className="empty-state">
              <h3>Travel Tourism Assistant</h3>
              <p>
                Ask about destinations, heritage attractions, itineraries, and
                local travel tips from your tourism guides.
              </p>

              <div className="starter-grid">
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    className="starter-card"
                    onClick={() => handleSend(item.prompt)}
                  >
                    <span className="starter-title">{item.title}</span>
                    <span className="starter-desc">{item.description}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="chat-timestamp">
                {formatTodayLabel(activeChat?.createdAt)}
              </div>
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
            </>
          )}

          {isLoading ? (
            <MessageBubble
              message={{ role: "bot", text: "" }}
              isLoading
            />
          ) : null}
          <div ref={bottomRef} />
        </div>
      </div>

      {error ? <div className="error-card">{error}</div> : null}

      <div className="composer-shell">
        <ChatInput
          onSend={handleSend}
          isLoading={isLoading}
          draftPrompt={draftPrompt}
        />
      </div>
    </section>
  );
}
