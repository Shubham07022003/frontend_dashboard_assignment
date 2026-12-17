# Design notes — "All work", redesigned for 10 am

## 1. The three questions

The person opening this screen at 10 am is a producer starting their day with 50 jobs
across 5 clients. The original flat table answers none of these quickly — late work is
visually identical to work due in two weeks. These are the three questions they most
want answered, in priority order:

1. **What needs my attention right now?**
   What is late, blocked or urgent — and what do I jump on first?
2. **What must ship today?**
   Which deadlines land today or tomorrow, and who owns them?
3. **What am I waiting on?**
   What is sitting with the client or stuck behind a blocker, so I know who to chase?

Why these three (and not, say, "how is each client doing?"): at 10 am this is a triage
moment, not a planning moment. The screen's job is to convert a wall of 50 equal rows
into a short, ordered action list. Client/health questions are weekly questions; they
remain answerable via the client filter.

## 2. Redesign: answering each question in under 5 seconds

**Answer strip (top of screen).** Three cards, one per question, each stating the
question in plain words with the answer as a big number plus a one-line breakdown
("10 late · 4 blocked · 5 urgent") and a single concrete "start here" item. Each card
focuses the work list to its set when clicked. The counts respond to the active filters,
so the answers stay true when looking at one client or owner.

**Work list grouped into five bands**, in action order, each with a one-line reason:

| Band | Contents | Question |
|---|---|---|
| Needs attention | not done and (late or blocked or urgent), worst first | Q1 |
| Due today & tomorrow | next 48h of deadlines not already in the band above | Q2 |
| Waiting on others | with the client (`client_review`) or `blocked` | Q3 |
| Upcoming | everything else, on track | — |
| Done | collapsed by default | — |

**Row anatomy.** A severity bar on the left edge (red = late/blocked, amber = due now,
blue = waiting, none = on track) makes late work obvious without reading. The due date
moves to the front as a plain-language badge ("3d late", "Today", "Tomorrow", "Nov 23")
instead of a mono date at the far right. Status is a chip; only high/urgent priority
surfaces as a badge.

## 3. What was removed, grouped, hidden or moved — and why

- **Removed:** the left sidebar (links to Shoots/Post/Deliveries/Admin/Hiring go
  nowhere in this screen and cost 180px of laptop width; client names moved into a
  working client filter). Every field it carried is still on the screen or in filters.
- **Grouped:** ID, Client, Brand and Type collapsed into one muted meta line under the
  title ("Sunrise Foods · Sunrise Chai · Shoot Prep · WRD-101"). They identify the work
  but are not how a producer decides what to touch first.
- **Hidden behind a click:** full details on row expand (exact due date + weekday,
  owner names and roles, brand, type, ID, priority). Nothing is dropped — the flat
  "normal/low" priority label is available here and in the priority filter, it just no
  longer competes for attention in every row.
- **Moved:** due date from last column (least prominent position) to first column;
  "Done" items from the middle of the list to a collapsed bottom band; the flat
  ID order of the table to severity order (blocked + late first, then other blocked
  work, then most-late, then urgent).

## 4. States

- **Normal:** the 50 real items from `data/`.
- **Empty (no data):** the answer strip zeroes out gracefully and the list shows a calm
  "nothing on the board" state. A second, distinct empty state exists for filters that
  match nothing, with a one-click "Clear filters".
- **Overloaded (5×):** a deterministic expansion of the real dataset to 250 items
  (same clients, brands, types, owners; due dates and statuses varied deterministically
  so lateness/urgency patterns survive). The layout degrades gracefully: bands keep
  their counts, Done stays collapsed, and the answer strip still gives the three
  numbers without scanning.

State switcher lives in the header (`?state=normal|empty|overloaded` also works).

## 5. Data

No fields were added to the source JSON. Everything extra is **derived at runtime**:
days late vs `today`, band membership, severity score for ordering. The 5× dataset for
the overloaded state is generated in `src/lib/data.ts` from the real items and is only
used when that state is selected.

## 6. AI usage

This build was produced with an AI coding agent (Arena) in one session: data analysis,
the design pass, the React implementation and these notes. The three questions were
derived by reading the actual dataset (10 late, 4 blocked, 5 urgent, 7 due today or
tomorrow as of `today: 2026-11-20`) and the original screenshot; wording, hierarchy and
cut/grouping decisions were kept only where they survived that check.
