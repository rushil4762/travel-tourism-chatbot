import { useState } from "react";

export default function ChatInput({ onSend, isLoading }) {
  const [value, setValue] = useState("");

  const handleSend = () => {
    if (!value.trim()) {
      return;
    }
    onSend(value);
    setValue("");
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-input">
      <input
        type="text"
        placeholder="Ask about places, attractions, or routes"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
      />
      <button type="button" onClick={handleSend} disabled={isLoading}>
        {isLoading ? (
          <span className="button-loading">
            <span className="spinner" />
            Sending...
          </span>
        ) : (
          "Send"
        )}
      </button>
    </div>
  );
}
