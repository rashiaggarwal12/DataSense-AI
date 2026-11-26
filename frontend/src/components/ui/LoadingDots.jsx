export default function LoadingDots() {
  return (
    <div className="ds-loading" role="status">
      <div className="ds-dots">
        <div className="ds-dot" />
        <div className="ds-dot" />
        <div className="ds-dot" />
      </div>
      <div className="ds-loading-text">Analysing…</div>
    </div>
  );
}
