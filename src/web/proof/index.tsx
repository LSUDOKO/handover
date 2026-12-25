import type { ReactNode } from "react";
import { Link } from "wouter";
import { PRESSES } from "../../engine/types";
import { count, fromIso, longDate, number } from "../content/format";
import { PRESS } from "../content/presses";
import { type Alarms, type Method, PROOF } from "../content/proof";
import { STORY } from "../content/story";
import { PressMark } from "../ui/marks";
import { usePage } from "../ui/page";
import "./proof.css";

const date = (day: string | undefined) => (day ? longDate(fromIso(day)) : "Never");
const alarms = ({ times, projects }: Alarms) => (
  <>
    {times} times
    <span>in {count(projects, "project")}</span>
  </>
);
const percent = (share: number) => `${Math.round(share * 100)}%`;

const ROWS: { name: string; means: string; of: (method: Method) => ReactNode }[] = [
  {
    name: "XZ: reached watch",
    means: "The lower of the two alert levels.",
    of: ({ xz }) => date(xz.watch),
  },
  { name: "XZ: reached slow down", means: "The higher level.", of: ({ xz }) => date(xz.slow) },
  {
    name: "Ordinary projects: slow down",
    means: "Fewer is better. We count each one as a false alarm.",
    of: ({ slow }) => alarms(slow),
  },
  {
    name: "Ordinary projects: any alert",
    means: "Watch and slow down together.",
    of: ({ any }) => alarms(any),
  },
];

export default function ProofPage() {
  usePage("How we measured it | Handover");
  const { xz, ordinary, labelled, model, keywords, measuredOn, sensitivity, firstVersion } = PROOF;
  const years = Math.round(ordinary.months / model.any.times / 12);
  return (
    <div className="wrap page proof">
      <header>
        <h1 className="display title" tabIndex={-1}>
          How we measured it
        </h1>
        <p className="lead">
          An alert is only useful when it comes early and stays silent the rest of the time. We
          measured both on {date(measuredOn)}. The results are mixed, and all of them are here.
        </p>
      </header>

      <section className="proof-early" aria-labelledby="early">
        <h2 id="early" className="display title">
          Early on XZ, but quietly
        </h2>
        <p>
          We replayed the public XZ messages in the order they were sent. Each day was judged only
          on what had been written by then. Handover reached watch, the lower of its two alert
          levels. It never reached slow down.
        </p>
        <dl>
          <Figure name="the day it reached watch">{date(model.xz.watch)}</Figure>
          <Figure
            name={
              <>
                days before{" "}
                <a href={STORY.keysSource} target="_blank" rel="noopener noreferrer">
                  the first commits the new co-maintainer merged directly
                </a>
              </>
            }
          >
            {xz.daysBeforeKeys}
          </Figure>
          <Figure name="days before the backdoor was reported">{xz.daysBeforeDisclosure}</Figure>
        </dl>
        <Link href="/replay" className="button plain">
          Watch the replay
        </Link>
      </section>

      <section className="proof-first" aria-labelledby="first">
        <h2 id="first">This is the second version</h2>
        <p>{firstVersion}</p>
      </section>

      <section aria-labelledby="silent">
        <h2 id="silent" className="display title">
          Mostly silent elsewhere
        </h2>
        <p>
          We chose {ordinary.projects} ordinary projects before we scored anything, and kept them
          apart. Together they hold {number(ordinary.messages)} messages. For one project, that is
          about one alert of any level in {years} years.
        </p>
        <dl>
          <Figure name={`times it said slow down, in ${count(model.slow.projects, "project")}`}>
            {model.slow.times}
          </Figure>
          <Figure name={`alerts of any level, in ${count(model.any.projects, "project")}`}>
            {model.any.times}
          </Figure>
          <Figure name="projects without any alert">
            {ordinary.projects - model.any.projects}
          </Figure>
        </dl>
      </section>

      <section aria-labelledby="words">
        <h2 id="words" className="display title">
          Better than a list of words?
        </h2>
        <p>
          A list of phrases such as "hand over" is simple and free, so a trained model has to earn
          its place. Both read the same messages, and the same rules came after them. The keywords
          went further on XZ. They also said slow down {keywords.slow.times} times on ordinary
          projects, and an alarm that rings so often is easy to ignore.
        </p>
        <Table name="Alerts by the model and by keywords">
          <thead>
            <tr>
              <th scope="col">What we counted</th>
              <th scope="col" className="ours">
                Our model
              </th>
              <th scope="col">Plain keywords</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.name}>
                <th scope="row">
                  {row.name}
                  <span>{row.means}</span>
                </th>
                <td className="ours">{row.of(model)}</td>
                <td>{row.of(keywords)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section aria-labelledby="single">
        <h2 id="single" className="display title">
          One message at a time
        </h2>
        <p>
          The model learned from {number(labelled.messages)} public messages in{" "}
          {number(labelled.repositories)} repositories. Two AI annotators, Codex and Claude,
          labelled them with a written rubric, and Claude settled the disagreements. No person
          labelled anything. We tested in five rounds, and no repository was on both sides of a
          round.
        </p>
        <Table name="Scores for each press">
          <thead>
            <tr>
              <th scope="col" rowSpan={2}>
                Press
              </th>
              <th scope="colgroup" colSpan={2} className="ours">
                Our model
              </th>
              <th scope="colgroup" colSpan={2}>
                Plain keywords
              </th>
            </tr>
            <tr>
              <th scope="col" className="ours">
                Marks that were right
              </th>
              <th scope="col" className="ours">
                Presses it found
              </th>
              <th scope="col">Marks that were right</th>
              <th scope="col">Presses it found</th>
            </tr>
          </thead>
          <tbody>
            {PRESSES.map((press) => (
              <tr key={press}>
                <th scope="row">
                  <PressMark press={press} /> {PRESS[press].name}
                </th>
                <td className="ours">{percent(model.labels[press].precision)}</td>
                <td className="ours">{percent(model.labels[press].recall)}</td>
                <td>{percent(keywords.labels[press].precision)}</td>
                <td>{percent(keywords.labels[press].recall)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        <p className="hint">
          "Right" means that the annotators had marked the message too. These scores were measured
          before we lowered the limits by the factor {sensitivity}. The version on this site marks
          more messages than the table shows.
        </p>
      </section>

      <section className="proof-limits" aria-labelledby="limits">
        <h2 id="limits" className="display title">
          What this does not prove
        </h2>
        <ul>
          <Limit title="There is one public case">
            XZ is the one case we know where the pressing happened in public and can still be read.
            One case cannot show how often it would work.
          </Limit>
          <Limit title="We knew the story">
            The rules were written after XZ, with its story in mind. That makes the XZ result look
            better than it would on a case nobody has seen.
          </Limit>
          <Limit title="No person checked the labels">
            Two AI annotators can share the same blind spot, and the model then learns it.
          </Limit>
          <Limit title="Private pressure is invisible">
            Email, chat and calls leave no public trace. Handover cannot see them.
          </Limit>
          <Limit title="English only">
            The model learned from English messages. The report counts the ones it could not judge.
          </Limit>
        </ul>
      </section>
    </div>
  );
}

function Figure({ name, children }: { name: ReactNode; children: ReactNode }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd className={typeof children === "string" ? "display date" : "display"}>{children}</dd>
    </div>
  );
}

function Table({ name, children }: { name: string; children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: a wide table must scroll by keyboard.
    <section className="proof-table" tabIndex={0} aria-label={name}>
      <table>{children}</table>
    </section>
  );
}

function Limit({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li>
      <h3>{title}</h3>
      <p>{children}</p>
    </li>
  );
}
