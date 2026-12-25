import type { ReactNode } from "react";
import { Link } from "wouter";
import { fromIso, longDate } from "../content/format";
import { type Method, PROOF } from "../content/proof";
import { usePage } from "../ui/page";
import { Value } from "../ui/value";
import "./proof.css";

const percent = (share: number | null) => (share === null ? null : `${Math.round(share * 100)}%`);
const date = (day: string | null) => (day === null ? null : longDate(fromIso(day)));

const ROWS: { name: string; means: string; of: (method: Method) => string | number | null }[] = [
  {
    name: "Marked messages that were right",
    means: "Of the messages it marked, the share that people had marked too.",
    of: (method) => percent(method.precision),
  },
  {
    name: "Pressing messages it found",
    means: "Of the messages people had marked, the share that it marked too.",
    of: (method) => percent(method.recall),
  },
  {
    name: "Ordinary projects told to slow down",
    means: "Lower is better. Each one is a false alarm.",
    of: (method) => method.falseAlarms,
  },
];

export default function ProofPage() {
  usePage("How we measured it | Handover");
  const { xz, ordinary, methods, measuredOn } = PROOF;
  return (
    <div className="wrap page proof">
      <header>
        <h1 className="display title" tabIndex={-1}>
          How we measured it
        </h1>
        <p className="lead">
          A warning is only useful when it comes early and stays silent the rest of the time. So we
          measured both.{" "}
          {measuredOn
            ? `The numbers are from ${date(measuredOn)}.`
            : "Some numbers are still being measured. We leave the gaps open."}
        </p>
      </header>

      <section className="proof-early" aria-labelledby="early">
        <h2 id="early" className="display title">
          Early enough on XZ?
        </h2>
        <p>
          We replayed the public XZ messages in the order they were sent. Each day was judged only
          on what had been written by then. We counted from the first day the level said slow down.
        </p>
        <dl>
          <Figure name="first day it said slow down" value={date(xz.warnedOn)} />
          <Figure name="days before the keys changed hands" value={xz.daysBeforeKeys} />
          <Figure name="days before the backdoor was reported" value={xz.daysBeforeDisclosure} />
        </dl>
        <Link href="/replay" className="button plain">
          Watch the replay
        </Link>
      </section>

      <section aria-labelledby="silent">
        <h2 id="silent" className="display title">
          Silent on ordinary projects?
        </h2>
        <p>
          We chose the ordinary projects before we scored anything and kept one group apart. No rule
          and no limit was changed after we had seen that group.
        </p>
        <dl>
          <Figure name="projects in the group" value={ordinary.projects} />
          <Figure name="messages in them" value={ordinary.messages} />
          <Figure name="reached watch and no more" value={ordinary.watch} />
          <Figure name="were told to slow down" value={ordinary.slow} />
        </dl>
      </section>

      <section aria-labelledby="words">
        <h2 id="words" className="display title">
          Better than a list of words?
        </h2>
        <p>
          A list of phrases such as "hand over" is simple and free. A trained model has to beat it
          to earn its place. Both saw the same messages, and the same rules came after them.
        </p>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a wide table must scroll by keyboard. */}
        <section className="proof-table" tabIndex={0} aria-label="Comparison table">
          <table>
            <thead>
              <tr>
                <th scope="col">What we counted</th>
                <th scope="col">Our model</th>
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
                  <td>
                    <Value of={row.of(methods.model)} />
                  </td>
                  <td>
                    <Value of={row.of(methods.keywords)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </section>

      <section className="proof-limits" aria-labelledby="limits">
        <h2 id="limits" className="display title">
          What this does not prove
        </h2>
        <ul>
          <Limit title="There is one public case">
            XZ is the one case we know where the pressing happened in public and can still be read.
            It shows that a warning was possible. It does not show how often it would work.
          </Limit>
          <Limit title="We knew the story">
            The people who wrote the rules had read about XZ. That makes the XZ result look better
            than it would on a case nobody has seen.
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

function Figure({ name, value }: { name: string; value: string | number | null }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd className={typeof value === "string" ? "display date" : "display"}>
        <Value of={value} />
      </dd>
    </div>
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
