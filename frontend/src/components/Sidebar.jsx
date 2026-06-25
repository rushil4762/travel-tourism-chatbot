export default function Sidebar({ documents, selected, onSelect, isLoading }) {

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h1>AI Tourism Assistant</h1>
        <p>Tourism Guide</p>
      </div>

      <div className="sidebar-section">
        <h2>Tourism Library</h2>
      </div>

      <div className="sidebar-list">
        {isLoading ? (
          <p className="sidebar-empty">Loading documents...</p>
        ) : null}

        {!isLoading && documents.length === 0 ? (
          <p className="sidebar-empty">No documents available.</p>
        ) : null}

        {!isLoading && documents.length > 0
          ? documents.map((doc) => (
              <div key={doc} className="doc-item">
                <span className="doc-name">{doc}</span>
              </div>
            ))
          : null}
      </div>
    </aside>
  );
}
