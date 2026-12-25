import { DAY, fromIso, isoDate, longDate } from "../content/format";
import { STEPS } from "./steps";

export interface Plan {
  project: string;
  person: string;
  /** YYYY-MM-DD */
  start: string;
  done: Record<string, boolean>;
  notes: Record<string, string>;
}

const KEY = "handover-plan";

export const emptyPlan = (): Plan => ({
  project: "",
  person: "",
  start: isoDate(Date.now()),
  done: {},
  notes: {},
});

export function loadPlan(): Plan {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Plan> | null;
    return { ...emptyPlan(), ...saved };
  } catch {
    return emptyPlan();
  }
}

/** Private windows and full disks refuse. The page then says so. */
export function savePlan(plan: Plan): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(plan));
    return true;
  } catch {
    return false;
  }
}

/** The day a step is due. Nothing while the start is not a whole date. */
export function due(plan: Plan, day: number): number | undefined {
  const start = fromIso(plan.start);
  return Number.isNaN(start) ? undefined : start + day * DAY;
}

export function toMarkdown(plan: Plan): string {
  const lines = [`# Handover plan${plan.project ? ` for ${plan.project}` : ""}`, ""];
  if (plan.person) lines.push(`Person who may get access: ${plan.person}`, "");
  for (const step of STEPS) {
    const at = due(plan, step.day);
    lines.push(
      `- [${plan.done[step.id] ? "x" : " "}] **${step.title}**${at === undefined ? "" : ` (from ${longDate(at)})`}`,
      `  ${step.text}`,
    );
    const note = plan.notes[step.id]?.trim();
    if (note) lines.push(`  Note: ${note.replace(/\s*\n\s*/g, " ")}`);
    if (step.source) lines.push(`  Source: [${step.source.name}](${step.source.url})`);
  }
  return `${lines.join("\n")}\n`;
}
