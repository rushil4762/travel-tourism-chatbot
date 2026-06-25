import { useEffect, useState } from "react";

import ChatHeader from "./components/ChatHeader.jsx";
import Sidebar from "./components/Sidebar.jsx";
import ChatArea from "./components/ChatArea.jsx";
import { getDocuments } from "./services/api.js";

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState("");
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [status, setStatus] = useState("Connected");
  const [clearToken, setClearToken] = useState(0);

  useEffect(() => {
    let isActive = true;

    const loadDocuments = async () => {
      try {
        const data = await getDocuments();
        if (!isActive) {
          return;
        }

        const uniqueDocs = Array.from(new Set(data));
        setDocuments(uniqueDocs);
        setSelectedDoc((prev) => prev || uniqueDocs[0] || "");
      } catch (error) {
        if (isActive) {
          setDocuments([]);
        }
      } finally {
        if (isActive) {
          setIsLoadingDocs(false);
        }
      }
    };

    loadDocuments();

    const intervalId = window.setInterval(loadDocuments, 15000);

    return () => {
      isActive = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        documents={documents}
        isLoading={isLoadingDocs}
        selected={selectedDoc}
        onSelect={setSelectedDoc}
      />
      <div className="main-panel">
        <ChatHeader onClear={() => setClearToken((prev) => prev + 1)} />
        <ChatArea
          onStatusChange={setStatus}
          selectedDoc={selectedDoc}
          clearToken={clearToken}
        />
      </div>
    </div>
  );
}
