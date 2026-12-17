// Pure derivation over the work data: date math, triage sets, banding, ordering.
import type { FocusKey, Priority, Status, WorkItem } from "../types";

export const DAY_MS = 86_400_000;

export const STATUS_LABELS: Record<Status, string> = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

const PRIORITY_RANK: Record<Priority, number> = { urgent: 3, high: 2, normal: 1, low: 0 };

/* ---------- dates ---------- */

function toDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function daysUntil(due: string, today: string): number {
  return Math.round((toDate(due).getTime() - toDate(today).getTime()) / DAY_MS);
}

const shortFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const longFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const headlineFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

export const shortDate = (iso: string): string => shortFmt.format(toDate(iso));
export const longDate = (iso: string): string => longFmt.format(toDate(iso));
export const headlineDate = (iso: string): string => headlineFmt.format(toDate(iso));

export type DueTone = "late" | "today" | "tomorrow" | "future" | "done";

export interface DueInfo {
  label: string;
  tone: DueTone;
  detail: string;
}

export function dueInfo(item: Pick<WorkItem, "due"> & { done: boolean }, today: string): DueInfo {
  const d = daysUntil(item.due, today);
  const date = shortDate(item.due);
  if (item.done) return { label: date, tone: "done", detail: `Was due ${longDate(item.due)}` };
  if (d < 0) {
    const n = -d;
    return {
      label: `${n}d late`,
      tone: "late",
      detail: `${longDate(item.due)} · ${n} day${n === 1 ? "" : "s"} overdue`,
    };
  }
  if (d === 0) return { label: "Today", tone: "today", detail: `${longDate(item.due)} · due today` };
  if (d === 1) return { label: "Tomorrow", tone: "tomorrow", detail: `${longDate(item.due)} · due tomorrow` };
  return { label: date, tone: "future", detail: `Due ${longDate(item.due)} · in ${d} days` };
}

/* ---------- enrichment ---------- */

export interface Enriched extends WorkItem {
  done: boolean;
  days: number; // days until due (negative = overdue)
  late: boolean;
  severity: number; // how loudly this item demands attention
  attention: boolean; // Q1 set: late, blocked or urgent
  dueSoon: boolean; // Q2 set: due today or tomorrow
  waiting: boolean; // Q3 set: with the client or blocked
}

export function enrich(items: WorkItem[], today: string): Enriched[] {
  return items.map((it) => {
    const done = it.status === "done";
    const days = daysUntil(it.due, today);
    const late = !done && days < 0;
    const blocked = it.status === "blocked";
    const urgent = it.priority === "urgent";
    return {
      ...it,
      done,
      days,
      late,
      severity: (blocked ? 4 : 0) + (late ? 2 : 0) + (urgent ? 1 : 0),
      attention: !done && (late || blocked || urgent),
      dueSoon: !done && days >= 0 && days <= 1,
      waiting: !done && (it.status === "client_review" || blocked),
    };
  });
}

/** Short human phrase for why an item demands attention: "blocked · 4d late · urgent". */
export function riskPhrase(it: Enriched): string {
  const parts: string[] = [];
  if (it.status === "blocked") parts.push("blocked");
  if (it.late) {
    const n = -it.days;
    parts.push(`${n} day${n === 1 ? "" : "s"} late`);
  }
  if (it.priority === "urgent" && parts.length === 0) parts.push("urgent");
  if (it.status === "client_review" && it.waiting && parts.length === 0) parts.push("with the client");
  return parts.join(" · ");
}

/* ---------- filters ---------- */

export interface Filters {
  query: string;
  client: string;
  owner: string;
  status: string;
  priority: string;
}

export const EMPTY_FILTERS: Filters = { query: "", client: "all", owner: "all", status: "all", priority: "all" };

export function filterItems(items: Enriched[], f: Filters): Enriched[] {
  const q = f.query.trim().toLowerCase();
  return items.filter((it) => {
    if (f.client !== "all" && it.client !== f.client) return false;
    if (f.owner !== "all" && !it.owners.includes(f.owner)) return false;
    if (f.status !== "all" && it.status !== f.status) return false;
    if (f.priority !== "all" && it.priority !== f.priority) return false;
    if (q) {
      const hay = `${it.title} ${it.id} ${it.client} ${it.brand} ${it.type}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function countActiveFilters(f: Filters): number {
  let n = 0;
  if (f.query.trim()) n++;
  if (f.client !== "all") n++;
  if (f.owner !== "all") n++;
  if (f.status !== "all") n++;
  if (f.priority !== "all") n++;
  return n;
}

export function focusFilter(items: Enriched[], focus: FocusKey | null): Enriched[] {
  if (!focus) return items;
  return items.filter((it) =>
    focus === "attention" ? it.attention : focus === "today" ? it.dueSoon : it.waiting,
  );
}

/* ---------- ordering ---------- */

const byDueAsc = (a: Enriched, b: Enriched): number => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0);
const byPriorityDesc = (a: Enriched, b: Enriched): number => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];

/** Worst first: blocked + late, then most late, then urgent. */
export function worstFirst(a: Enriched, b: Enriched): number {
  return b.severity - a.severity || a.days - b.days || byPriorityDesc(a, b) || byDueAsc(a, b);
}

const byDueThenPriority = (a: Enriched, b: Enriched): number => byDueAsc(a, b) || byPriorityDesc(a, b) || worstFirst(a, b);

/* ---------- bands ---------- */

export type BandKey = "attention" | "dueNow" | "waiting" | "upcoming" | "done";

export interface Band {
  key: BandKey;
  title: string;
  blurb: string;
  tone: "red" | "amber" | "blue" | "neutral" | "green";
  items: Enriched[];
}

export function buildBands(list: Enriched[]): Band[] {
  const attention: Enriched[] = [];
  const dueNow: Enriched[] = [];
  const waiting: Enriched[] = [];
  const upcoming: Enriched[] = [];
  const done: Enriched[] = [];

  for (const it of list) {
    if (it.done) done.push(it);
    else if (it.attention) attention.push(it);
    else if (it.dueSoon) dueNow.push(it);
    else if (it.waiting) waiting.push(it);
    else upcoming.push(it);
  }

  attention.sort(worstFirst);
  dueNow.sort(byDueThenPriority);
  waiting.sort(byDueThenPriority);
  upcoming.sort(byDueThenPriority);
  done.sort(byDueAsc);

  return [
    {
      key: "attention",
      title: "Needs attention",
      blurb: "Late, blocked or urgent — in the order to deal with them.",
      tone: "red",
      items: attention,
    },
    {
      key: "dueNow",
      title: "Due today & tomorrow",
      blurb: "The next 48 hours of deadlines.",
      tone: "amber",
      items: dueNow,
    },
    {
      key: "waiting",
      title: "Waiting on others",
      blurb: "Sitting with the client or stuck. Blocked and late work is promoted to Needs attention.",
      tone: "blue",
      items: waiting,
    },
    {
      key: "upcoming",
      title: "Upcoming",
      blurb: "On track — nothing needed from you yet.",
      tone: "neutral",
      items: upcoming,
    },
    {
      key: "done",
      title: "Done",
      blurb: "Completed work.",
      tone: "green",
      items: done,
    },
  ];
}

/* ---------- the three answers ---------- */

export interface Triage {
  attention: Enriched[];
  dueSoon: Enriched[];
  waiting: Enriched[];
  todayCount: number;
  tomorrowCount: number;
  lateCount: number;
  blockedCount: number;
  urgentCount: number;
  clientReviewCount: number;
  highDueSoonCount: number;
  dueSoonOwnerCount: number;
}

export function buildTriage(list: Enriched[]): Triage {
  const active = list.filter((it) => !it.done);
  const attention = active.filter((it) => it.attention).sort(worstFirst);
  const dueSoon = active.filter((it) => it.dueSoon).sort(byDueThenPriority);
  const waiting = active.filter((it) => it.waiting).sort(worstFirst);
  return {
    attention,
    dueSoon,
    waiting,
    todayCount: dueSoon.filter((it) => it.days === 0).length,
    tomorrowCount: dueSoon.filter((it) => it.days === 1).length,
    lateCount: active.filter((it) => it.late).length,
    blockedCount: active.filter((it) => it.status === "blocked").length,
    urgentCount: active.filter((it) => it.priority === "urgent").length,
    clientReviewCount: active.filter((it) => it.status === "client_review").length,
    highDueSoonCount: dueSoon.filter((it) => it.priority === "high" || it.priority === "urgent").length,
    dueSoonOwnerCount: new Set(dueSoon.flatMap((it) => it.owners)).size,
  };
}
