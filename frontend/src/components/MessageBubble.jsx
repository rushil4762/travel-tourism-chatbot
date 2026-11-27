import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import TypingIndicator from "./TypingIndicator.jsx";

const MARKDOWN_COMPONENTS = {
  table: ({ node, ...props }) => (
    <div className="markdown-table-wrap">
      <table {...props} />
    </div>
  ),
  a: ({ node, ...props }) => (
    <a {...props} target="_blank" rel="noopener noreferrer" />
  ),
};

export default function MessageBubble({ message, isLoading = false }) {
  const [copied, setCopied] = useState(false);

  const isUser = message.role === "user";
  const isSystem = message.role === "system";
  const isBot = !isUser && !isSystem;
  const trimmedText = message.text ? message.text.trim() : "";

  const handleCopy = async () => {
    if (!trimmedText || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(trimmedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors.
    }
  };

  return (
    <div
      className={`message-row ${isUser ? "user" : "bot"} ${
        isSystem ? "system" : ""
      }`}
    >
      <div
        className={`message-column ${
          isUser ? "user" : isSystem ? "system" : "bot"
        }`}
      >
        <div
          className={`message-bubble ${isUser ? "user" : "bot"} ${
            isSystem ? "system" : ""
          }`}
        >
          {isLoading ? (
            <TypingIndicator />
          ) : isBot ? (
            <div className="markdown-body">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={MARKDOWN_COMPONENTS}
              >
                {trimmedText}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="message-text user-text">{trimmedText}</p>
          )}
        </div>

        {isBot && !isLoading && trimmedText ? (
          <div className="message-actions">
            <button
              type="button"
              className={`copy-button ${copied ? "copied" : ""}`}
              onClick={handleCopy}
              aria-label="Copy response"
              title="Copy response"
            >
              {copied ? (
                <>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M9.55 18.2 4.8 13.45l1.4-1.4 3.35 3.35 8.25-8.25 1.4 1.4-9.65 9.65Z"
                      fill="currentColor"
                    />
                  </svg>
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M16 1H6a2 2 0 0 0-2 2v12h2V3h10V1Zm3 4H10a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16H10V7h9v14Z"
                      fill="currentColor"
                    />
                  </svg>
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
