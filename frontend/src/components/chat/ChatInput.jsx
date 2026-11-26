import { useEffect, useRef } from "react";
import { Icon } from "../ui/Icons";

export default function ChatInput({ query, setQuery, onSend, loading }) {
  const inputRef = useRef(null);

  // Keep focus in the box so people can ask question after question.
  useEffect(() => {
    if (!loading) inputRef.current?.focus();
  }, [loading]);

  const canSend = !loading && query.trim().length > 0;

  return (
    <form
      className="ds-input-inner"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSend) onSend();
      }}
    >
      <input
        ref={inputRef}
        className="ds-input-field"
        placeholder={
          loading ? "Working on it…" : "Ask anything about your data…"
        }
        aria-label="Ask a question about your data"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <button
        type="submit"
        className="ds-send-btn"
        disabled={!canSend}
        aria-label="Send"
      >
        <Icon.Send />
      </button>
    </form>
  );
}
