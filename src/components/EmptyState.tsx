interface Props {
  /** "board" = the workspace has no data at all; "results" = filters matched nothing. */
  variant: "board" | "results";
  onReset: () => void;
}

function TrayIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M6 24.5 10.5 11a2 2 0 0 1 1.9-1.4h15.2a2 2 0 0 1 1.9 1.4L34 24.5v4a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M6 24.5h8l1.6 3h8.8l1.6-3h8" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export default function EmptyState({ variant, onReset }: Props) {
  const board = variant === "board";
  return (
    <div className="empty" role="status">
      <div className="empty-icon">
        <TrayIcon />
      </div>
      <h2>{board ? "Nothing on the board" : "Nothing matches these filters"}</h2>
      <p>
        {board
          ? "This workspace has no work items right now. New jobs will show up here the moment they land."
          : "The board has work on it, but nothing passes the current search and filters."}
      </p>
      <button type="button" className="btn-primary" onClick={onReset}>
        {board ? "Load the normal board" : "Clear filters"}
      </button>
    </div>
  );
}
