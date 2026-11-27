export default function ChatHeader({
  title = "Travel Tourism Assistant",
  status = "Connected",
  sidebarOpen = true,
  onToggleSidebar,
  onNewChat,
  hasMessages = false,
}) {
  const isOnline = status === "Connected";

  return (
    <header className="app-header">
      <div className="header-left">
        {!sidebarOpen ? (
          <button
            type="button"
            className="header-icon-btn"
            onClick={onToggleSidebar}
            aria-label="Open sidebar"
            title="Open sidebar"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Zm5 0H6v14h3V5Zm2 0v14h7V5h-7Z"
                fill="currentColor"
              />
            </svg>
          </button>
        ) : null}
        <h1 className="app-title">{title}</h1>
      </div>

      <div className="header-right">
        <span className={`header-status ${isOnline ? "online" : "offline"}`}>
          <span className="status-dot" />
          {status}
        </span>

        {hasMessages ? (
          <button
            type="button"
            className="header-new-chat"
            onClick={onNewChat}
            title="Start a new chat"
          >
            New chat
          </button>
        ) : null}
      </div>
    </header>
  );
}
