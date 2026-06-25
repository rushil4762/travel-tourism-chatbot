export default function ChatHeader({ onClear }) {
  return (
    <header className="app-header">
      <div className="header-text">
        <p className="app-title">AI Tourism Assistant</p>
        <p className="app-subtitle">
          Ask travel questions from uploaded tourism guides.
        </p>
      </div>
      <button type="button" className="clear-chat" onClick={onClear}>
        Clear Chat
      </button>
    </header>
  );
}
