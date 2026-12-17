# All work — morning triage board

The studio's "All work" screen, rebuilt in React as a **morning triage board**. Three
questions are answered at the top of the screen at a glance — *What needs my attention
now?*, *What must ship today?*, *What am I waiting on?* — and the work list is banded
in the order to deal with it. Works on laptop and phone, in light and dark themes,
with working filters and three data states (normal / empty / 5× load).

Design rationale — the 3 questions, what was removed, grouped and moved, and why —
is in [`docs/design-notes.md`](docs/design-notes.md).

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