import { Icon } from "../ui/Icons";

function timeAgo(ts) {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d} d ago`;
  return new Date(ts).toLocaleDateString();
}

export default function Sidebar({
  chats,
  activeId,
  open,
  onClose,
  onNew,
  onOpen,
  onDelete,
}) {
  return (
    <>
      <div
        className={`ds-sidebar-scrim${open ? " open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`ds-sidebar${open ? " open" : ""}`}
        aria-label="Chat history"
      >
        <button className="ds-sidebar-new" onClick={onNew}>
          <Icon.Plus /> New chat
        </button>

        <div className="ds-sidebar-label">History</div>

        {chats.length === 0 ? (
          <p className="ds-sidebar-empty">
            Your chats will appear here. They're saved in this browser only.
          </p>
        ) : (
          <ul className="ds-sidebar-list">
            {chats.map((c) => {
              const firstQ = c.history.find((t) => t.query)?.query;
              return (
                <li key={c.id}>
                  <div
                    className={`ds-chat-item${c.id === activeId ? " active" : ""}`}
                  >
                    <button
                      className="ds-chat-item-main"
                      onClick={() => onOpen(c.id)}
                      title={firstQ ? `${c.name} · ${firstQ}` : c.name}
                    >
                      <span className="ds-chat-item-title">
                        {firstQ ?? "No questions yet"}
                      </span>
                      <span className="ds-chat-item-meta">
                        <Icon.File size={12} />
                        <span className="ds-chat-item-file">{c.name}</span>
                        <span>· {timeAgo(c.updatedAt)}</span>
                      </span>
                    </button>
                    <button
                      className="ds-chat-item-delete"
                      onClick={() => onDelete(c.id)}
                      aria-label={`Delete chat about ${c.name}`}
                      title="Delete chat"
                    >
                      <Icon.Trash />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <p className="ds-sidebar-foot">
          <Icon.Lock /> Stored privately in this browser
        </p>
      </aside>
    </>
  );
}
