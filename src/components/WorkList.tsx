import { useState } from "react";
import type { Band, Enriched } from "../lib/derive";
import { PRIORITY_LABELS, STATUS_LABELS, dueInfo } from "../lib/derive";
import { TODAY, personByInitials } from "../lib/data";

const ROW_LIMIT = 20;

interface Props {
  bands: Band[];
  expandedId: string | null;
  onToggleExpand: (id: string | null) => void;
}

function Avatar({ initials }: { initials: string }) {
  const person = personByInitials[initials];
  return (
    <span className="avatar" title={person ? `${person.name} · ${person.role}` : initials}>
      {initials}
    </span>
  );
}

function StatusChip({ status }: { status: Enriched["status"] }) {
  return <span className={`status-chip st-${status}`}>{STATUS_LABELS[status]}</span>;
}

function WorkRow({
  item,
  expanded,
  onToggle,
}: {
  item: Enriched;
  expanded: boolean;
  onToggle: () => void;
}) {
  const due = dueInfo(item, TODAY);
  const tone = item.done
    ? "done"
    : item.late || item.status === "blocked"
      ? "late"
      : item.attention || item.dueSoon
        ? "now"
        : item.waiting
          ? "wait"
          : "ok";

  return (
    <li className={`row-wrap${expanded ? " is-open" : ""}`}>
      <button type="button" className="row" data-tone={tone} aria-expanded={expanded} onClick={onToggle}>
        <span className="row-due">
          <span className={`due-badge due-${due.tone}`}>{due.label}</span>
        </span>

        <span className="row-main">
          <span className="row-title">{item.title}</span>
          <span className="row-meta">
            {item.client} · {item.brand} · {item.type} · <span className="mono">{item.id}</span>
          </span>
        </span>

        <span className="row-owners">
          {item.owners.map((o) => (
            <Avatar key={o} initials={o} />
          ))}
        </span>

        <span className="row-tags">
          <StatusChip status={item.status} />
          {item.priority === "urgent" && <span className="prio-badge prio-urgent">Urgent</span>}
          {item.priority === "high" && <span className="prio-badge prio-high">High</span>}
        </span>

        <svg className="row-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {expanded && (
        <div className="row-detail">
          <dl>
            <div>
              <dt>Due</dt>
              <dd>{due.detail}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <StatusChip status={item.status} />
              </dd>
            </div>
            <div>
              <dt>Priority</dt>
              <dd>{PRIORITY_LABELS[item.priority]}</dd>
            </div>
            <div>
              <dt>ID</dt>
              <dd className="mono">{item.id}</dd>
            </div>
            <div>
              <dt>Client</dt>
              <dd>{item.client}</dd>
            </div>
            <div>
              <dt>Brand</dt>
              <dd>{item.brand}</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>{item.type}</dd>
            </div>
            <div className="detail-owners">
              <dt>Owners</dt>
              <dd>
                {item.owners.map((o) => {
                  const p = personByInitials[o];
                  return <span key={o}>{p ? `${p.name} (${p.role})` : o}</span>;
                })}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </li>
  );
}

export default function WorkList({ bands, expandedId, onToggleExpand }: Props) {
  const [showAll, setShowAll] = useState<Record<string, boolean>>({});
  const [doneOpen, setDoneOpen] = useState(false);

  return (
    <div className="bands">
      {bands.map((band) => {
        if (band.items.length === 0) return null;
        const isDone = band.key === "done";
        const collapsed = isDone && !doneOpen;
        const limit = collapsed ? 0 : showAll[band.key] ? band.items.length : ROW_LIMIT;
        const shown = band.items.slice(0, limit);
        const hidden = band.items.length - shown.length;

        return (
          <section
            className={`band tone-${band.tone}`}
            key={band.key}
            aria-label={`${band.title}, ${band.items.length} items`}
          >
            <header className="band-head">
              <h2>
                <span className="band-dot" aria-hidden="true" />
                {band.title}
                <span className="band-count">{band.items.length}</span>
              </h2>
              <p className="band-blurb">{band.blurb}</p>
              {isDone && (
                <button
                  type="button"
                  className="text-btn band-toggle"
                  aria-expanded={!collapsed}
                  onClick={() => setDoneOpen((o) => !o)}
                >
                  {collapsed ? `Show ${band.items.length} done` : "Hide done"}
                </button>
              )}
            </header>

            {!collapsed && (
              <ul className="rows">
                {shown.map((item) => (
                  <WorkRow
                    key={item.id}
                    item={item}
                    expanded={expandedId === item.id}
                    onToggle={() => onToggleExpand(expandedId === item.id ? null : item.id)}
                  />
                ))}
              </ul>
            )}

            {!collapsed && hidden > 0 && (
              <button type="button" className="show-more" onClick={() => setShowAll((s) => ({ ...s, [band.key]: true }))}>
                Show {hidden} more in {band.title.toLowerCase()}
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}
