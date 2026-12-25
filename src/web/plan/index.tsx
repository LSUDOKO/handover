import { useEffect, useRef, useState } from "react";
import { longDate } from "../content/format";
import { Art } from "../ui/art";
import { CopyButton } from "../ui/copy";
import { gsap, useMotion } from "../ui/motion";
import { usePage } from "../ui/page";
import { STEPS, type Step } from "./steps";
import { due, emptyPlan, loadPlan, type Plan, savePlan, toMarkdown } from "./store";
import "./plan.css";

/** Steps that begin on the same day stand together. */
const DAYS = [...Map.groupBy(STEPS, (step) => step.day)];

export default function PlanPage() {
  usePage("A safe handover plan | Handover");
  const [plan, setPlan] = useState(loadPlan);
  const [saved, setSaved] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => setSaved(savePlan(plan)), [plan]);
  useMotion(root, () => {
    gsap.from(".plan-title span", {
      "--w": "50%",
      duration: 1.4,
      ease: "elastic.out(1, 0.7)",
      stagger: 0.12,
      delay: 0.15,
    });
  });

  const change = (part: Partial<Plan>) => setPlan((old) => ({ ...old, ...part }));
  const count = STEPS.filter((step) => plan.done[step.id]).length;

  return (
    <div className="wrap page plan" ref={root}>
      <header className="plan-head">
        <div>
          <h1 className="display title plan-title" tabIndex={-1}>
            <span>Hand over</span> <span>slowly</span>
          </h1>
          <p className="lead">
            Sharing the work can save a project. This plan spreads it over about ten months, so that
            nobody has to be trusted all at once.
          </p>
        </div>
        <Art name="padlock" eager />
      </header>

      <form className="plan-about" onSubmit={(event) => event.preventDefault()}>
        <div className="field">
          <label htmlFor="project">Project</label>
          <input
            id="project"
            value={plan.project}
            onChange={(event) => change({ project: event.target.value })}
            autoComplete="off"
          />
        </div>
        <div className="field">
          <label htmlFor="person">Who may get access</label>
          <input
            id="person"
            value={plan.person}
            onChange={(event) => change({ person: event.target.value })}
            autoComplete="off"
          />
        </div>
        <div className="field">
          <label htmlFor="start">The plan starts on</label>
          <input
            id="start"
            type="date"
            value={plan.start}
            onChange={(event) => change({ start: event.target.value })}
          />
        </div>
      </form>

      <div className="plan-bar">
        <p role="status">
          {count} of {STEPS.length} steps done.{" "}
          {saved
            ? "Saved in this browser only."
            : "This browser does not let us save, so copy the plan before you leave."}
        </p>
        <div className="plan-actions">
          <CopyButton text={() => toMarkdown(plan)} name="Copy as Markdown" />
          <button type="button" className="button plain" onClick={() => window.print()}>
            Print
          </button>
          <Restart onRestart={() => setPlan(emptyPlan())} />
        </div>
      </div>

      <ol className="plan-days">
        {DAYS.map(([day, steps]) => {
          const at = due(plan, day);
          return (
            <li key={day} className="plan-day">
              <h2 className="plan-date">
                <span className="display">{day === 0 ? "Start" : `Day ${day}`}</span>
                {at !== undefined && (
                  <time dateTime={new Date(at).toISOString().slice(0, 10)}>{longDate(at)}</time>
                )}
              </h2>
              <ul>
                {steps.map((step) => (
                  <StepCard
                    key={step.id}
                    step={step}
                    done={plan.done[step.id] ?? false}
                    note={plan.notes[step.id] ?? ""}
                    onDone={(done) => change({ done: { ...plan.done, [step.id]: done } })}
                    onNote={(note) => change({ notes: { ...plan.notes, [step.id]: note } })}
                  />
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
      <p className="hint plan-ours">
        The order triage, then write, then release, and the months between them, are our own
        suggestion. The other steps name the guide they come from. Change what does not fit your
        project.
      </p>
    </div>
  );
}

/** Asks once more, because it removes what was typed. */
function Restart({ onRestart }: { onRestart: () => void }) {
  const [sure, setSure] = useState(false);
  return (
    <button
      type="button"
      className="button plain"
      onBlur={() => setSure(false)}
      onClick={() => {
        if (sure) onRestart();
        setSure(!sure);
      }}
    >
      {sure ? "Yes, clear everything" : "Start again"}
    </button>
  );
}

interface CardProps {
  step: Step;
  done: boolean;
  note: string;
  onDone: (done: boolean) => void;
  onNote: (note: string) => void;
}

function StepCard({ step, done, note, onDone, onNote }: CardProps) {
  return (
    <li className={done ? "step done" : "step"}>
      <label className="step-tick">
        <input type="checkbox" checked={done} onChange={(event) => onDone(event.target.checked)} />
        <span>{step.title}</span>
      </label>
      <p>{step.text}</p>
      <div className="field">
        <label htmlFor={`note-${step.id}`} className="step-note">
          Your note<span className="sr-only"> for: {step.title}</span>
        </label>
        <textarea
          id={`note-${step.id}`}
          rows={1}
          value={note}
          onChange={(event) => onNote(event.target.value)}
        />
      </div>
      <p className="step-source">
        {step.source ? (
          <>
            From:{" "}
            <a href={step.source.url} target="_blank" rel="noopener noreferrer">
              {step.source.name}
            </a>
          </>
        ) : (
          "Our own suggestion"
        )}
      </p>
    </li>
  );
}
