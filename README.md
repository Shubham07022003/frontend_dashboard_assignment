# All work — morning triage board

The studio's "All work" screen, rebuilt in React as a **morning triage board**: the
three questions a producer opens it with are answered at the top of the screen at a
glance, and the work list is banded in the order to deal with it. Works on laptop and
phone, in light and dark themes, with working filters and three data states (normal /
empty / 5× load).

Full design rationale lives in [`docs/design-notes.md`](docs/design-notes.md).

## The 3 questions — answered

The person opening this screen at 10 am wants three things. Each is answered by its
own card at the top of the screen — a count, a breakdown and a named first action —
and each card focuses the work list to its set. Answers below are from the real data
(`today` = 2026-11-20):

1. **What needs my attention right now?** → **17 items** need attention — 10 late ·
   4 blocked · 5 urgent. *Do this first:* "Location + props list for Bloom Men shoot"
   (WRD-128) — blocked and 4 days late.
2. **What must ship today?** → **5 items ship today**, 2 more tomorrow, 4 high
   priority, 5 owners covering. *First deadline:* "Export + deliver all formats for
   Northwind 5G" (WRD-139) — AK, today.
3. **What am I waiting on?** → **12 items** are stuck behind someone else — 8 with
   the client, 4 blocked. *Chase first:* the same WRD-128 — the worst wait is also
   the top fire.

Why these three: at 10 am this is a triage moment, not a planning one. The screen's
job is to turn 50 equal rows into a short, ordered action list. (Client-portfolio
questions are weekly questions — still answerable through the client filter.)

## What was removed, grouped and moved, and why

- **Removed** — the left sidebar (its links to Shoots/Post/Deliveries/Admin/Hiring
  lead nowhere on this screen and cost 180px of laptop width; the client names live
  on as a working client filter), and the always-on "low/normal" priority labels
  (constant noise in a triage view — still available behind the row expand and in the
  priority filter).
- **Grouped** — ID, client, brand and type into one muted meta line under the title
  ("Sunrise Foods · Sunrise Chai · Shoot Prep · WRD-101"). They identify the work but
  don't decide what to touch first.
- **Hidden behind a click** — full details on row expand: exact due date + weekday,
  owner names and roles, brand, type, ID, priority. Nothing a person needs is
  dropped — it just stops competing with the decision.
- **Moved** — the due date from the last column (least prominent position) to the
  first, as plain language ("3d late", "Today", "Tomorrow"); "Done" items from the
  middle of the list to a collapsed bottom band; and the flat table order to severity
  order — blocked + late first, then other blocked work, then most late, then urgent.

Late and blocked work carries a red row edge, so it's obvious even without reading.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

Production build (for Vercel/Netlify/GitHub Pages — deploy the `dist/` folder):

```bash
npm run build    # type-check + build into dist/
npm run preview  # serve the production build locally
```

The app is a Vite + React + TypeScript single page. It imports the real data from
`data/` at build time (no mockups, no server API needed). Use the **Data** switcher
in the page header to flip between the three states — or use URL params:
`?state=empty`, `?state=overloaded`.

## The data

All names, clients and brands are made up. The app only reads these files; nothing is
ever written back to them.

### `data/work-items.json`

`today` ("2026-11-20") is the current date the screen measures lateness against.
`items` holds the 50 jobs across 5 clients:

| Field | Meaning |
| --- | --- |
| `id` | Job id, e.g. `WRD-101` |
| `title` | What the job is |
| `client` | Sunrise Foods, Kestrel Motors, Bloom Skincare, Northwind Telecom or Halo Jewellers |
| `brand` | The client's brand the job is for, e.g. `Sunrise Oats` |
| `type` | Kind of work: Shoot Prep, Thumbnail, Edit Feedback, Final Delivery, … |
| `status` | `todo`, `in_progress`, `client_review`, `blocked` or `done` |
| `priority` | `low`, `normal`, `high` or `urgent` |
| `owners` | Array of initials — resolved through the people file |
| `due` | Deadline as `YYYY-MM-DD` |

### `data/people-and-clients.json`

- `people` — who the initials belong to: `RM` = Riya Menon (Producer), `PS` = Pranav
  Shah (Editor), `JT` = Jia Tan (Motion designer), `SD` = Sana Dutt (Editor),
  `MK` = Mihir Kapoor (Copywriter), `NV` = Neha Verma (Designer), `AK` = Arjun Kale
  (Account manager).
- `clients` — each client and its brands; also sets the order of the client filter.

### Derived at runtime (`src/lib/`) — no source fields added

Everything the screen computes lives in code, not in the JSON: days late vs `today`,
the three question sets (needs attention / due soon / waiting on others), band
membership and severity ordering, plain-language due labels ("3d late", "Today"),
and the 250-item **5× load** dataset (a deterministic expansion of the real 50 for
the overloaded state).