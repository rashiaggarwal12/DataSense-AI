import { useEffect, useRef } from "react";
import WelcomeCard from "./WelcomeCard";
import SparkleAvatar from "./SparkleAvatar";
import ResponseRenderer from "../response/ResponseRenderer";
import LoadingDots from "../ui/LoadingDots";

// Keeps the latest content in view while it grows (e.g. an AI answer
// typing out), unless the person has scrolled up to read something.
function useFollowBottom(containerRef, bottomRef) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let lastHeight = el.offsetHeight;
    const ro = new ResizeObserver(() => {
      const grew = el.offsetHeight > lastHeight;
      lastHeight = el.offsetHeight;
      const distance =
        document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      if (grew && distance < 260) {
        bottomRef.current?.scrollIntoView({ block: "end" });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef, bottomRef]);
}

export default function ChatView({
  dataset,
  chatHistory,
  loading,
  restoring,
  notice,
  bottomRef,
}) {
  const containerRef = useRef(null);
  useFollowBottom(containerRef, bottomRef);

  return (
    <div className="ds-chat" ref={containerRef}>
      <WelcomeCard dataset={dataset} />

      {chatHistory.map((turn, idx) => (
        <div key={idx} className="ds-turn">
          <div className="ds-user-row">
            <div className="ds-user-bubble">{turn.query}</div>
          </div>

          <div className="ds-assistant-row">
            <SparkleAvatar size="sm" />
            <div className="ds-assistant-body">
              <ResponseRenderer
                response={turn.response}
                mode={turn.mode}
                animate={!!turn.fresh}
              />
            </div>
          </div>
        </div>
      ))}

      {restoring && (
        <div className="ds-restore-banner" role="status">
          <span className="ds-spinner sm" /> Reconnecting {dataset.name}…
        </div>
      )}

      {notice && (
        <div className="ds-error-card ds-notice" role="alert">
          {notice}
        </div>
      )}

      {loading && (
        <div className="ds-assistant-row">
          <SparkleAvatar size="sm" thinking />
          <div className="ds-assistant-body">
            <LoadingDots />
          </div>
        </div>
      )}

      <div ref={bottomRef} className="ds-chat-end" />
    </div>
  );
}
