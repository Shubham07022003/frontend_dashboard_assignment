import type { FocusKey } from "../types";
import type { Triage } from "../lib/derive";
import { riskPhrase } from "../lib/derive";

interface Props {
  triage: Triage;
  focus: FocusKey | null;
  onFocus: (f: FocusKey | null) => void;
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="chip">{children}</span>;
}

interface CardProps {
  tone: "red" | "amber" | "blue";
  question: string;
  num: number;
  unit: string;
  chips: string[];
  firstLabel: string;
  firstText: string;
  cta: string;
  active: boolean;
  onClick: () => void;
}

function QuestionCard({ tone, question, num, unit, chips, firstLabel, firstText, cta, active, onClick }: CardProps) {
  return (
    <button
      type="button"
      className={`answer-card tone-${tone}${active ? " is-active" : ""}`}
      aria-pressed={active}
      onClick={onClick}
    >
      <span className="answer-q">{question}</span>
      <span className="answer-main">
        <span className="answer-num">{num}</span>
        <span className="answer-unit">{num === 1 ? unit.replace(/s$/, "") : unit}</span>
      </span>
      {chips.length > 0 && (
        <span className="answer-chips">
          {chips.map((c) => (
            <Chip key={c}>{c}</Chip>
          ))}
        </span>
      )}
      <span className="answer-first">
        <span className="answer-first-label">{firstLabel}</span>
        <span className="answer-first-text">{firstText}</span>
      </span>
      <span className="answer-cta">
        {active ? "Showing these" : cta}
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}

export default function AnswerStrip({ triage, focus, onFocus }: Props) {
  const toggle = (f: FocusKey) => onFocus(focus === f ? null : f);

  const top1 = triage.attention[0];
  const top2 = triage.dueSoon[0];
  const top3 = triage.waiting[0];

  const chips1 = [
    triage.lateCount > 0 ? `${triage.lateCount} late` : "",
    triage.blockedCount > 0 ? `${triage.blockedCount} blocked` : "",
    triage.urgentCount > 0 ? `${triage.urgentCount} urgent` : "",
  ].filter(Boolean);

  const chips2 = [
    triage.tomorrowCount > 0 ? `${triage.tomorrowCount} more tomorrow` : "",
    triage.highDueSoonCount > 0 ? `${triage.highDueSoonCount} high priority` : "",
    triage.dueSoonOwnerCount > 0 ? `${plural(triage.dueSoonOwnerCount, "owner")} covering` : "",
  ].filter(Boolean);

  const chips3 = [
    triage.clientReviewCount > 0 ? `${triage.clientReviewCount} with the client` : "",
    triage.blockedCount > 0 ? `${triage.blockedCount} blocked` : "",
  ].filter(Boolean);

  return (
    <section className="answers" aria-label="The three questions this screen answers">
      <QuestionCard
        tone="red"
        question="What needs my attention now?"
        num={triage.attention.length}
        unit="items"
        chips={chips1}
        firstLabel="Do this first"
        firstText={
          top1
            ? `${top1.title} — ${riskPhrase(top1) || "needs a decision"}`
            : "Nothing is late, blocked or urgent. Breathe out."
        }
        cta="Show these"
        active={focus === "attention"}
        onClick={() => toggle("attention")}
      />
      <QuestionCard
        tone="amber"
        question="What must ship today?"
        num={triage.todayCount}
        unit="ship today"
        chips={chips2}
        firstLabel="First deadline"
        firstText={
          top2
            ? `${top2.title} — ${top2.owners.join(", ")}${top2.days === 0 ? ", today" : ", tomorrow"}`
            : "No deadlines today or tomorrow."
        }
        cta="Show today + tomorrow"
        active={focus === "today"}
        onClick={() => toggle("today")}
      />
      <QuestionCard
        tone="blue"
        question="What am I waiting on?"
        num={triage.waiting.length}
        unit="items"
        chips={chips3}
        firstLabel="Chase first"
        firstText={
          top3
            ? `${top3.title} — ${riskPhrase(top3) || "waiting"}`
            : "Nothing is waiting on anyone else."
        }
        cta="Show waiting items"
        active={focus === "waiting"}
        onClick={() => toggle("waiting")}
      />
    </section>
  );
}
