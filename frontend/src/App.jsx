import { useState, useRef, useEffect } from "react";
import "./styles/globals.css";

import { uploadDataset, getSchema, getPreview, chat } from "./services/api";
import { buildStarterSuggestions, buildFollowUps } from "./utils/suggestions";
import { useTheme } from "./utils/theme";
import {
  listChats,
  saveChat,
  saveFile,
  getFile,
  deleteChat,
  newChatId,
  MAX_FILE_BYTES,
} from "./utils/historyStore";

import Navbar from "./components/layout/Navbar";
import Sidebar from "./components/layout/Sidebar";
import Landing from "./components/upload/Landing";
import ChatView from "./components/chat/ChatView";
import BottomBar from "./components/layout/BottomBar";

const SAMPLE_URL = "/samples/sales.csv";
const SIDEBAR_KEY = "datasense-sidebar";
const WIDE = "(min-width: 1024px)";

function initialSidebarOpen() {
  return window.matchMedia(WIDE).matches && localStorage.getItem(SIDEBAR_KEY) !== "closed";
}

// Entries keep a `fresh` flag only for this visit (drives animations);
// it is never written to storage.
const forStorage = (history) =>
  history.map((t) => {
    const copy = { ...t };
    delete copy.fresh;
    return copy;
  });

async function sessionAlive(sessionId) {
  if (!sessionId) return false;
  return getSchema(sessionId).then(() => true, () => false);
}

// Makes sure the backend still holds this chat's dataset. After a server
// restart, re-uploads the saved file and replays the latest successful
// analysis so "why…?" follow-ups have their context again.
async function ensureSession(ds, history) {
  if (await sessionAlive(ds.sessionId)) return ds;

  const blob = ds.fileSaved ? await getFile(ds.id).catch(() => null) : null;
  if (!blob) {
    throw new Error(
      "This dataset is no longer on the server and wasn't saved in the browser (it may be too large). Upload the file again to keep asking questions."
    );
  }

  const res = await uploadDataset(new File([blob], ds.name));
  const next = { ...ds, sessionId: res.session_id };

  const lastAnalysis = [...history]
    .reverse()
    .find((t) => t.mode === "analytics" && !t.response?.error);
  if (lastAnalysis) await chat(next.sessionId, lastAnalysis.query).catch(() => {});

  return next;
}

export default function App() {
  // dataset: { id, sessionId, name, rows, columns, schema, preview, fileSaved, createdAt }
  const [dataset, setDataset] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [chats, setChats] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [notice, setNotice] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(initialSidebarOpen);
  const [theme, toggleTheme] = useTheme();

  const bottomRef = useRef(null);
  const openToken = useRef(0);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chatHistory, loading]);

  useEffect(() => {
    listChats().then(setChats).catch(() => {}); // storage unavailable: app still works
  }, []);

  const isWide = () => window.matchMedia(WIDE).matches;
  const closeSidebarOnNarrow = () => !isWide() && setSidebarOpen(false);

  const toggleSidebar = () => {
    setSidebarOpen((open) => {
      if (isWide()) localStorage.setItem(SIDEBAR_KEY, open ? "closed" : "open");
      return !open;
    });
  };

  // ── Persistence ───────────────────────────────────────────────────────────
  const persist = (ds, history) => {
    const record = { ...ds, history: forStorage(history), updatedAt: Date.now() };
    setChats((prev) =>
      [record, ...prev.filter((c) => c.id !== record.id)].sort(
        (a, b) => b.updatedAt - a.updatedAt
      )
    );
    saveChat(record).catch(() => {});
  };

  const starterSuggestions = dataset
    ? buildStarterSuggestions(dataset.schema, dataset.rows)
    : [];

  // ── Upload ────────────────────────────────────────────────────────────────
  const handleUpload = async (file) => {
    if (!file || uploading) return;

    if (!/\.(csv|xlsx|xls)$/i.test(file.name)) {
      setUploadError("Please upload a CSV or Excel (.xlsx, .xls) file.");
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const res = await uploadDataset(file);

      // Schema and preview power the welcome card and suggestions; the
      // app still works without them.
      const [schema, preview] = await Promise.all([
        getSchema(res.session_id).then((s) => s.columns).catch(() => []),
        getPreview(res.session_id).then((p) => p.rows).catch(() => []),
      ]);

      const id = newChatId();
      let fileSaved = file.size <= MAX_FILE_BYTES;
      if (fileSaved) await saveFile(id, file).catch(() => (fileSaved = false));

      const ds = {
        id,
        sessionId: res.session_id,
        name: res.filename,
        rows: res.rows,
        columns: res.columns,
        schema,
        preview,
        fileSaved,
        createdAt: Date.now(),
      };

      openToken.current++;
      setDataset(ds);
      setChatHistory([]);
      setQuery("");
      setNotice(
        fileSaved
          ? null
          : "This file is over 50 MB, so it isn't saved in the browser. Your questions are saved, but you'll need to upload it again after the server restarts."
      );
      persist(ds, []);
    } catch (error) {
      setUploadError(error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSample = async () => {
    try {
      const blob = await (await fetch(SAMPLE_URL)).blob();
      handleUpload(new File([blob], "sales.csv", { type: "text/csv" }));
    } catch {
      setUploadError("Couldn't load the sample dataset.");
    }
  };

  const handleReset = () => {
    openToken.current++;
    setDataset(null);
    setChatHistory([]);
    setQuery("");
    setUploadError(null);
    setNotice(null);
    setRestoring(false);
    closeSidebarOnNarrow();
  };

  // ── History ───────────────────────────────────────────────────────────────
  const handleOpenChat = async (id) => {
    closeSidebarOnNarrow();
    if (id === dataset?.id) return;

    const record = chats.find((c) => c.id === id);
    if (!record) return;

    const { history, ...ds } = record;
    delete ds.updatedAt;
    const token = ++openToken.current;

    setDataset(ds);
    setChatHistory(history);
    setQuery("");
    setNotice(null);
    setUploadError(null);
    setRestoring(true);

    try {
      const next = await ensureSession(ds, history);
      if (token !== openToken.current) return; // switched away meanwhile
      if (next.sessionId !== ds.sessionId) {
        setDataset(next);
        saveChat({ ...record, sessionId: next.sessionId }).catch(() => {});
      }
    } catch (error) {
      if (token === openToken.current) setNotice(error.message);
    } finally {
      if (token === openToken.current) setRestoring(false);
    }
  };

  const handleDeleteChat = async (id) => {
    const record = chats.find((c) => c.id === id);
    if (!window.confirm(`Delete this chat about ${record?.name ?? "this dataset"}?`)) return;
    setChats((prev) => prev.filter((c) => c.id !== id));
    deleteChat(id).catch(() => {});
    if (id === dataset?.id) handleReset();
  };

  // ── Query ─────────────────────────────────────────────────────────────────
  const handleQuery = async (customQuery) => {
    const q = (customQuery ?? query).trim();
    if (!q || loading || restoring || !dataset) return;

    setQuery("");
    setLoading(true);

    let ds = dataset;
    let entry;
    try {
      let result = await chat(ds.sessionId, q);

      // The server restarted while this chat was open: reconnect, retry once.
      if (result.mode === "session") {
        ds = await ensureSession(ds, chatHistory);
        setDataset(ds);
        setNotice(null);
        result = await chat(ds.sessionId, q);
      }
      entry = { query: q, mode: result.mode, response: result.response, fresh: true };
    } catch (error) {
      entry = { query: q, mode: "error", response: { error: error.message }, fresh: true };
    }

    const nextHistory = [...chatHistory, entry];
    setChatHistory(nextHistory);
    setLoading(false);
    persist(ds, nextHistory);
  };

  const last = chatHistory[chatHistory.length - 1];
  const followUps = last
    ? last.response?.error
      ? starterSuggestions.filter((s) => s !== last.query).slice(0, 3)
      : buildFollowUps(last.response, last.mode)
    : starterSuggestions;

  return (
    <div className={`ds-root${sidebarOpen ? " sidebar-open" : ""}`}>
      <Navbar
        dataset={dataset}
        onReset={handleReset}
        theme={theme}
        onToggleTheme={toggleTheme}
        onToggleSidebar={toggleSidebar}
        sidebarOpen={sidebarOpen}
      />

      <Sidebar
        chats={chats}
        activeId={dataset?.id}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNew={handleReset}
        onOpen={handleOpenChat}
        onDelete={handleDeleteChat}
      />

      <main className="ds-main">
        {dataset ? (
          <ChatView
            key={dataset.id}
            dataset={dataset}
            chatHistory={chatHistory}
            loading={loading}
            restoring={restoring}
            notice={notice}
            bottomRef={bottomRef}
          />
        ) : (
          <Landing
            onFile={handleUpload}
            onSample={handleSample}
            uploading={uploading}
            error={uploadError}
          />
        )}
      </main>

      {dataset && (
        <BottomBar
          suggestions={loading || restoring ? [] : followUps}
          suggestionsLabel={
            !last ? "Try asking" : last.response?.error ? "Try instead" : "Follow up"
          }
          onSuggestionClick={handleQuery}
          query={query}
          setQuery={setQuery}
          onSend={() => handleQuery()}
          loading={loading || restoring}
        />
      )}
    </div>
  );
}
