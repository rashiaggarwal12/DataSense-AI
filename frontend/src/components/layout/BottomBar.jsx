import ChatInput from "../chat/ChatInput";
import Footer from "./Footer";

export default function BottomBar({
  suggestions,
  suggestionsLabel,
  onSuggestionClick,
  query,
  setQuery,
  onSend,
  loading,
}) {
  return (
    <div className="ds-bottom-bar">
      <div className="ds-input-bar">
        {suggestions.length > 0 && (
          <div className="ds-bar-chips">
            <span className="ds-bar-chips-label">{suggestionsLabel}</span>
            {suggestions.map((s) => (
              <button
                key={s}
                className="ds-bar-chip"
                onClick={() => onSuggestionClick(s)}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <ChatInput
          query={query}
          setQuery={setQuery}
          onSend={onSend}
          loading={loading}
        />
      </div>

      <Footer />
    </div>
  );
}
