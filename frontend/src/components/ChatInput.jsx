import { useEffect, useRef, useState } from "react";

export default function ChatInput({ onSend, isLoading, draftPrompt }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  useEffect(() => {
    if (draftPrompt && draftPrompt.text) {
      setValue(draftPrompt.text);
      window.requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          const end = draftPrompt.text.length;
          textareaRef.current.setSelectionRange(end, end);
        }
      });
    }
  }, [draftPrompt]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) {
      return;
    }
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
  }, [value]);

  const handleSend = () => {
    if (!value.trim() || isLoading) {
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
    <div className="composer-container">
      <div className="chat-input">
        <textarea
          ref={textareaRef}
          rows={1}
          placeholder="Ask Travel Tourism Assistant"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={isLoading || !value.trim()}
          aria-label="Send message"
          title="Send message"
        >
          {isLoading ? (
            <span className="spinner" />
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 4l-6.5 6.5 1.4 1.4 4.1-4.1V20h2V7.8l4.1 4.1 1.4-1.4L12 4Z"
                fill="currentColor"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
