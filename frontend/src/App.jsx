import { useEffect, useState } from "react";

import ChatHeader from "./components/ChatHeader.jsx";
import Sidebar from "./components/Sidebar.jsx";
import ChatArea from "./components/ChatArea.jsx";
import { getDocuments } from "./services/api.js";

const STORAGE_KEY = "travel_tourism_chats_v1";

const formatGuideName = (filename) =>
  filename
    .replace(/\.pdf$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const loadSavedChats = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState("");
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [status, setStatus] = useState("Connected");
  const [chats, setChats] = useState(loadSavedChats);
  const [activeChatId, setActiveChatId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [draftPrompt, setDraftPrompt] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
    } catch {
      // Ignore storage quota errors.
    }
  }, [chats]);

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
        setStatus("Connected");
      } catch {
        if (isActive) {
          setDocuments([]);
          setStatus("Offline");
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

  const activeChat = chats.find((chat) => chat.id === activeChatId) || null;

  const handleNewChat = () => {
    setActiveChatId(null);
  };

  const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);
  };

  const handleDeleteChat = (chatId) => {
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
    }
  };

  const handleUpdateMessages = (chatId, updater, firstQuestionTitle) => {
    setChats((prev) => {
      const exists = prev.some((chat) => chat.id === chatId);
      if (!exists) {
        const nextMessages =
          typeof updater === "function" ? updater([]) : updater;
        const cleanTitle = (firstQuestionTitle || "New Travel Chat").trim();
        const title =
          cleanTitle.length > 38 ? `${cleanTitle.slice(0, 38)}...` : cleanTitle;
        return [
          {
            id: chatId,
            title,
            createdAt: new Date().toISOString(),
            messages: nextMessages,
          },
          ...prev,
        ];
      }

      return prev.map((chat) => {
        if (chat.id !== chatId) {
          return chat;
        }
        const nextMessages =
          typeof updater === "function" ? updater(chat.messages) : updater;
        return { ...chat, messages: nextMessages };
      });
    });
  };

  const handleSelectGuide = (doc) => {
    setSelectedDoc(doc);
    const label = formatGuideName(doc).replace(/\s+state$/i, "");
    setDraftPrompt({
      id: Date.now(),
      text: `Tell me about the top places to visit and travel tips for ${label}.`,
    });
  };

  return (
    <div className={`app-shell ${sidebarOpen ? "" : "sidebar-collapsed"}`}>
      <Sidebar
        documents={documents}
        isLoading={isLoadingDocs}
        selected={selectedDoc}
        onSelectGuide={handleSelectGuide}
        chats={chats}
        activeChatId={activeChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        status={status}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
      />
      <div className="main-panel">
        <ChatHeader
          title={activeChat ? activeChat.title : "Travel Tourism Assistant"}
          status={status}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onNewChat={handleNewChat}
          hasMessages={Boolean(activeChat && activeChat.messages.length > 0)}
        />
        <ChatArea
          activeChat={activeChat}
          activeChatId={activeChatId}
          onEnsureChatId={setActiveChatId}
          onUpdateMessages={handleUpdateMessages}
          onStatusChange={setStatus}
          selectedDoc={selectedDoc}
          draftPrompt={draftPrompt}
        />
      </div>
    </div>
  );
}
