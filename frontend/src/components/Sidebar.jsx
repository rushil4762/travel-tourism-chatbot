const formatGuideTitle = (filename) =>
  filename
    .replace(/\.pdf$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default function Sidebar({
  documents,
  selected,
  onSelectGuide,
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  isLoading,
  status = "Connected",
  isOpen = true,
  onToggle,
}) {
  const isOnline = status === "Connected";

  if (!isOpen) {
    return null;
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <button
          type="button"
          className="sidebar-brand-btn"
          onClick={onNewChat}
          title="Travel Tourism Assistant"
        >
          <span className="brand-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path
                d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm3.9 6.1-2.1 5.7-5.7 2.1 2.1-5.7 5.7-2.1Zm-3.9 2.7a1.2 1.2 0 1 0 1.2 1.2 1.2 1.2 0 0 0-1.2-1.2Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span className="brand-title">Travel Tourism Assistant</span>
        </button>

        <button
          type="button"
          className="sidebar-icon-btn"
          onClick={onToggle}
          aria-label="Close sidebar"
          title="Close sidebar"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Zm5 0H6v14h3V5Zm2 0v14h7V5h-7Z"
              fill="currentColor"
            />
          </svg>
        </button>
      </div>

      <div className="sidebar-actions">
        <button type="button" className="new-chat-row" onClick={onNewChat}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25Zm17.71-10.21a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83Z"
              fill="currentColor"
            />
          </svg>
          <span>New chat</span>
        </button>
      </div>

      <div className="sidebar-scroll">
        <div className="sidebar-group">
          <div className="sidebar-group-label">Tourism Guides</div>
          <div className="sidebar-list">
            {isLoading ? (
              <p className="sidebar-empty">Loading guides...</p>
            ) : null}

            {!isLoading && documents.length === 0 ? (
              <p className="sidebar-empty">No guides found.</p>
            ) : null}

            {!isLoading && documents.length > 0
              ? documents.map((doc) => (
                  <button
                    key={doc}
                    type="button"
                    title={doc}
                    className={`sidebar-row ${selected === doc ? "selected-guide" : ""}`}
                    onClick={() => onSelectGuide(doc)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2Z"
                        fill="currentColor"
                      />
                    </svg>
                    <span className="sidebar-row-text">
                      {formatGuideTitle(doc)}
                    </span>
                  </button>
                ))
              : null}
          </div>
        </div>

        <div className="sidebar-group">
          <div className="sidebar-group-label">Recents</div>
          <div className="sidebar-list">
            {chats.length === 0 ? (
              <p className="sidebar-empty">No recent chats</p>
            ) : (
              chats.map((chat) => (
                <div
                  key={chat.id}
                  className={`sidebar-recent-wrap ${
                    activeChatId === chat.id ? "active" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="sidebar-row recent-row"
                    onClick={() => onSelectChat(chat.id)}
                    title={chat.title}
                  >
                    <span className="sidebar-row-text">{chat.title}</span>
                  </button>
                  <button
                    type="button"
                    className="recent-delete-btn"
                    onClick={() => onDeleteChat(chat.id)}
                    aria-label="Delete chat"
                    title="Delete chat"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-profile">
          <span className="profile-badge">TT</span>
          <div className="profile-meta">
            <span className="profile-name">Travel Tourism Assistant</span>
            <span className={`profile-status ${isOnline ? "online" : "offline"}`}>
              <span className="status-dot" />
              {isOnline ? "Online" : "Offline"}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
