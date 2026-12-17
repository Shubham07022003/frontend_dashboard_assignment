import type { DataState, Theme } from "../types";

const STATES: { key: DataState; label: string }[] = [
  { key: "normal", label: "Normal" },
  { key: "empty", label: "Empty" },
  { key: "overloaded", label: "5× load" },
];

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
  dataState: DataState;
  onDataState: (s: DataState) => void;
}

export default function TopBar({ theme, onToggleTheme, dataState, onDataState }: Props) {
  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <div className="brand-block">
          <span className="brand-name">Workspace</span>
          <span className="brand-sep" aria-hidden="true">
            /
          </span>
          <span className="brand-page">All work</span>
        </div>

        <div className="topbar-tools">
          <div className="state-switch" role="group" aria-label="Preview data state">
            <span className="state-switch-label">Data</span>
            {STATES.map((s) => (
              <button
                key={s.key}
                type="button"
                className={`seg-btn${dataState === s.key ? " is-active" : ""}`}
                aria-pressed={dataState === s.key}
                onClick={() => onDataState(s.key)}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            title={theme === "dark" ? "Light theme" : "Dark theme"}
          >
            {theme === "dark" ? (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="3.25" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M8 1.5v1.6M8 12.9v1.6M14.5 8h-1.6M3.1 8H1.5M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1M12.6 12.6l-1.1-1.1M4.5 4.5L3.4 3.4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5 5.8 5.8 0 1 0 13.5 9.6Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
