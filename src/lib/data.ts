// Loads the real data from data/ and derives the datasets for the three UI states.
import peopleJson from "../../data/people-and-clients.json";
import workJson from "../../data/work-items.json";
import type { ClientInfo, DataState, Person, WorkItem } from "../types";

export const people: Person[] = peopleJson.people as Person[];
export const clients: ClientInfo[] = peopleJson.clients as ClientInfo[];
export const personByInitials: Record<string, Person> = Object.fromEntries(
  people.map((p) => [p.initials, p]),
);

export const TODAY: string = workJson.today;

/** The real dataset: data/work-items.json. */
export const baseItems: WorkItem[] = workJson.items as unknown as WorkItem[];

/**
 * Overloaded state: a deterministic 5× expansion of the real dataset (250 items).
 * Same clients, brands, types, owners, statuses and priorities as the real data so
 * the distribution stays realistic; ids are new and due dates shift deterministically
 * so lateness and deadline patterns survive at scale. Used only by the "5× load" state.
 */
export function buildOverloaded(base: WorkItem[]): WorkItem[] {
  const out: WorkItem[] = [...base];
  let n = 201;
  for (let copy = 1; copy <= 4; copy++) {
    for (let i = 0; i < base.length; i++) {
      const src = base[i];
      const shift = ((i * 7 + copy * 11) % 25) - 9; // -9..+15 days
      out.push({
        ...src,
        id: `WRD-${n++}`,
        due: shiftISO(src.due, shift),
        owners: [...src.owners],
      });
    }
  }
  return out;
}

function shiftISO(iso: string, days: number): string {
  const ms = Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

export function itemsForState(state: DataState): WorkItem[] {
  if (state === "empty") return [];
  if (state === "overloaded") return buildOverloaded(baseItems);
  return baseItems;
}

const STATES: DataState[] = ["normal", "empty", "overloaded"];

export function initialStateFromURL(): DataState {
  const param = new URLSearchParams(window.location.search).get("state");
  return STATES.includes(param as DataState) ? (param as DataState) : "normal";
}

export function syncStateToURL(state: DataState): void {
  const url = new URL(window.location.href);
  if (state === "normal") url.searchParams.delete("state");
  else url.searchParams.set("state", state);
  window.history.replaceState(null, "", url);
}
