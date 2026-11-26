import { Icon } from "../ui/Icons";

export default function Navbar({
  dataset,
  onReset,
  theme,
  onToggleTheme,
  onToggleSidebar,
  sidebarOpen,
}) {
  const isDark = theme === "dark";

  return (
    <nav className="ds-nav">
      <div className="ds-nav-left">
        <button
          className="ds-icon-btn"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? "Hide chat history" : "Show chat history"}
          aria-expanded={sidebarOpen}
          title="Chat history"
        >
          <Icon.Menu />
        </button>

        <button
          className="ds-nav-brand"
          onClick={onReset}
          aria-label="DataSense AI home"
        >
          <img src="/logo.svg" alt="" className="ds-nav-logo" />
          <span className="ds-logo">DataSense AI</span>
        </button>
      </div>

      <div className="ds-nav-right">
        {dataset ? (
          <>
            <div className="ds-nav-pill" title={dataset.name}>
              <Icon.File />
              <span className="ds-nav-pill-name">{dataset.name}</span>
              <span className="ds-nav-pill-count">
                {Number(dataset.rows).toLocaleString()} rows
              </span>
            </div>

            <button className="ds-nav-btn" onClick={onReset}>
              <Icon.Plus />
              <span className="ds-hide-sm">New dataset</span>
            </button>
          </>
        ) : (
          <div className="ds-nav-tagline">Python computes. AI explains.</div>
        )}

        <button
          className="ds-icon-btn"
          onClick={onToggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Light mode" : "Dark mode"}
        >
          {isDark ? <Icon.Sun /> : <Icon.Moon />}
        </button>
      </div>
    </nav>
  );
}
