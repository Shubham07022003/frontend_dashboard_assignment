import { useCallback, useEffect, useMemo, useState } from "react";
import TopBar from "./components/TopBar";
import AnswerStrip from "./components/AnswerStrip";
import Toolbar from "./components/Toolbar";
import WorkList from "./components/WorkList";
import EmptyState from "./components/EmptyState";
import type { DataState, FocusKey, Theme } from "./types";
import {
  EMPTY_FILTERS,
  buildBands,
  buildTriage,
  enrich,
  filterItems,
  focusFilter,
  headlineDate,
  type Filters,
} from "./lib/derive";
import { TODAY, clients, initialStateFromURL, itemsForState, people, syncStateToURL } from "./lib/data";

function initialTheme(): Theme {
  const saved = window.localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [dataState, setDataState] = useState<DataState>(initialStateFromURL);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [focus, setFocus] = useState<FocusKey | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("theme", theme);
  }, [theme]);

  const changeDataState = useCallback((s: DataState) => {
    setDataState(s);
    syncStateToURL(s);
    setExpandedId(null);
  }, []);

  const items = useMemo(() => itemsForState(dataState), [dataState]);
  const enriched = useMemo(() => enrich(items, TODAY), [items]);
  const filtered = useMemo(() => filterItems(enriched, filters), [enriched, filters]);
  const visible = useMemo(() => focusFilter(filtered, focus), [filtered, focus]);
  const bands = useMemo(() => buildBands(visible), [visible]);
  const triage = useMemo(() => buildTriage(filtered), [filtered]);

  const clientNames = useMemo(() => {
    const present = new Set(items.map((i) => i.client));
    const ordered = clients.map((c) => c.name).filter((name) => present.has(name));
    const extras = [...present].filter((name) => !ordered.includes(name)).sort();
    return [...ordered, ...extras];
  }, [items]);

  const clearAll = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setFocus(null);
  }, []);

  const subtitle =
    items.length === 0
      ? "No work items in this workspace"
      : `${items.length} items across ${clientNames.length} clients · ${headlineDate(TODAY)} · sorted by what needs you first`;

  return (
    <div className="app">
      <TopBar
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        dataState={dataState}
        onDataState={changeDataState}
      />

      <main className="wrap page">
        <header className="page-head">
          <p className="eyebrow">
            Production <span className="eyebrow-sep">·</span> <em>{headlineDate(TODAY)}</em>
          </p>
          <div className="page-title-row">
            <h1>All work</h1>
            {dataState === "overloaded" && (
              <span className="chip chip-solid">Stress test · {items.length} items (5× normal)</span>
            )}
          </div>
          <p className="subtitle">{subtitle}</p>
        </header>

        <AnswerStrip triage={triage} focus={focus} onFocus={setFocus} />

        <Toolbar
          filters={filters}
          onFilters={setFilters}
          focus={focus}
          onFocus={setFocus}
          focusLabel={`${visible.length} of ${filtered.length} items`}
          people={people}
          clientNames={clientNames}
        />

        {items.length === 0 ? (
          <EmptyState variant="board" onReset={() => changeDataState("normal")} />
        ) : visible.length === 0 ? (
          <EmptyState variant="results" onReset={clearAll} />
        ) : (
          <WorkList bands={bands} expandedId={expandedId} onToggleExpand={setExpandedId} />
        )}

        <footer className="page-foot">
          Real data from <span className="mono">data/work-items.json</span> (today = {TODAY}) and{" "}
          <span className="mono">data/people-and-clients.json</span> · design notes in{" "}
          <span className="mono">docs/design-notes.md</span>
        </footer>
      </main>
    </div>
  );
}
