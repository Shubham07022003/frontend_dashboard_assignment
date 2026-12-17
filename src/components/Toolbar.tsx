import { useState } from "react";
import type { FocusKey, Person } from "../types";
import type { Filters } from "../lib/derive";
import { EMPTY_FILTERS, PRIORITY_LABELS, STATUS_LABELS, countActiveFilters } from "../lib/derive";
import type { Priority, Status } from "../types";

interface Props {
  filters: Filters;
  onFilters: (f: Filters) => void;
  focus: FocusKey | null;
  onFocus: (f: FocusKey | null) => void;
  focusLabel: string | null;
  people: Person[];
  clientNames: string[];
}

const FOCUS_LABELS: Record<FocusKey, string> = {
  attention: "Needs attention",
  today: "Due today & tomorrow",
  waiting: "Waiting on others",
};

export default function Toolbar({ filters, onFilters, focus, onFocus, focusLabel, people, clientNames }: Props) {
  const [open, setOpen] = useState(false);
  const activeCount = countActiveFilters(filters);
  const set = (patch: Partial<Filters>) => onFilters({ ...filters, ...patch });

  return (
    <section className="toolbar" aria-label="Filter work">
      <div className="wrap toolbar-inner">
        <div className="toolbar-row">
          <label className="search">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
              <circle cx="6.5" cy="6.5" r="4.25" stroke="currentColor" strokeWidth="1.5" />
              <path d="m9.8 9.8 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              placeholder="Search title, client, brand, ID…"
              value={filters.query}
              onChange={(e) => set({ query: e.target.value })}
              aria-label="Search work items"
            />
          </label>

          <button
            type="button"
            className={`filter-toggle only-mobile${open ? " is-open" : ""}`}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            Filters{activeCount > 0 ? ` (${activeCount})` : ""}
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path d="m2 3.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className={`selects${open ? " is-open" : ""}`}>
            <select
              value={filters.client}
              onChange={(e) => set({ client: e.target.value })}
              aria-label="Filter by client"
            >
              <option value="all">All clients</option>
              {clientNames.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={filters.owner}
              onChange={(e) => set({ owner: e.target.value })}
              aria-label="Filter by owner"
            >
              <option value="all">All owners</option>
              {people.map((p) => (
                <option key={p.initials} value={p.initials}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={filters.status}
              onChange={(e) => set({ status: e.target.value })}
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              {(Object.keys(STATUS_LABELS) as Status[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <select
              value={filters.priority}
              onChange={(e) => set({ priority: e.target.value })}
              aria-label="Filter by priority"
            >
              <option value="all">All priorities</option>
              {(Object.keys(PRIORITY_LABELS) as Priority[]).map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>

            {activeCount > 0 && (
              <button type="button" className="text-btn" onClick={() => onFilters(EMPTY_FILTERS)}>
                Clear filters
              </button>
            )}
          </div>
        </div>

        {focus && (
          <div className="focus-row">
            <span className="focus-chip">
              Showing: {FOCUS_LABELS[focus]}
              <button type="button" className="focus-x" aria-label="Clear question focus" onClick={() => onFocus(null)}>
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                  <path d="m2 2 6 6M8 2 2 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </span>
            {focusLabel && <span className="focus-note">{focusLabel}</span>}
          </div>
        )}
      </div>
    </section>
  );
}
