import { useMemo, useRef } from "react";
import { Link } from "wouter";
import type { Level, Reading } from "../../engine/types";
import { count, longDate, number } from "../content/format";
import { LEVEL } from "../content/words";
import { Art } from "../ui/art";
import { gsap, useMotion } from "../ui/motion";
import { fullest, pressing, standing } from "./derive";
import { Replies } from "./replies";
import { Share } from "./share";
import { Signals } from "./signals";
import { Timeline } from "./timeline";
import "./report.css";

interface Props {
  reading: Reading;
  /** Said above the report, for example that the project is invented. */
  note?: string;
  /** Opened from a link, so there is nothing to store again. */
  shared?: boolean;
  /** Made from pasted text or a file, which may not be public. */
  confidential?: boolean;
}

export function Report({ reading, note, shared, confidential }: Props) {
  const { level } = reading.peak;
  const presses = useMemo(() => pressing(reading).length, [reading]);
  const moment = useMemo(() => fullest(reading), [reading]);

  return (
    <article className="report">
      <Header reading={reading} note={note} />

      {presses > 0 && (
        <section aria-labelledby="timeline">
          <h2 id="timeline" className="display title">
            {level === "quiet" ? "A few single messages" : "Who pressed, and when"}
          </h2>
          {level === "quiet" && (
            <p className="lead">
              {count(presses, "message")} read as pressing, but they do not add up to a pattern.
              Every project gets some.
            </p>
          )}
          <Timeline reading={reading} />
        </section>
      )}

      {level !== "quiet" && (
        <>
          <section aria-labelledby="signals">
            <h2 id="signals" className="display title">
              Why we say so
            </h2>
            <Signals reading={reading} moment={moment} />
          </section>
          <Gain reading={reading} />
        </>
      )}

      {level !== "quiet" && (
        <section aria-labelledby="summary">
          <h2 id="summary" className="display title">
            What to say
          </h2>
          <Replies reading={reading} confidential={confidential} />
        </section>
      )}

      <Next level={level} />

      {!shared && (
        <section aria-labelledby="share">
          <h2 id="share" className="display title">
            Ask a friend to look
          </h2>
          <p className="lead report-lead">
            A second pair of eyes helps. You can store this report and send somebody the link.
            {confidential && " It holds the text you pasted, so share it only if you may."}
          </p>
          <Share reading={reading} />
        </section>
      )}
    </article>
  );
}

/** Resting width of the heading. Pressure makes it narrow, quiet lets it breathe. */
const WIDTH: Record<Level, number> = { quiet: 136, watch: 84, slow: 50 };

function Header({ reading, note }: { reading: Reading; note?: string }) {
  const { level } = reading.peak;
  const root = useRef<HTMLElement>(null);
  const now = standing(reading);
  useMotion(root, () => {
    gsap.fromTo(
      ".report-title",
      { "--w": level === "quiet" ? "60%" : "128%" },
      {
        "--w": `${WIDTH[level]}%`,
        duration: 1.5,
        ease: level === "quiet" ? "elastic.out(1, 0.6)" : "press",
        delay: 0.2,
      },
    );
  }, [level]);

  const keepers = [...new Set(reading.messages.filter((m) => m.keeper).map((m) => m.author))];

  return (
    <header className={`report-head ${level}`} ref={root}>
      {note && <p className="report-note">{note}</p>}
      <p className="report-name">{reading.name}</p>
      <h1
        className="display report-title"
        tabIndex={-1}
        style={{ "--w": `${WIDTH[level]}%` } as React.CSSProperties}
      >
        {LEVEL[level].title}
      </h1>
      <div className="report-says">
        <p className="lead">{LEVEL[level].says}</p>
        {level !== "quiet" && (
          <p>
            First reached on {longDate(reading.peak.at)}. {now}
          </p>
        )}
        {level !== "quiet" && (
          <p className="report-jump">
            <a href="#timeline" className="button">
              See the messages
            </a>
            <a href="#summary" className="button plain">
              Get a calm reply
            </a>
          </p>
        )}
      </div>
      {level === "quiet" && <Art name="tortoise" className="report-tortoise" eager sizes="26rem" />}
      <dl className="report-facts">
        <div>
          <dt>Messages read</dt>
          <dd>{number(reading.messageCount)}</dd>
        </div>
        <div>
          <dt>Accounts</dt>
          <dd>{number(reading.accountCount)}</dd>
        </div>
        <div>
          <dt>From</dt>
          <dd>{longDate(reading.from)}</dd>
        </div>
        <div>
          <dt>To</dt>
          <dd>{longDate(reading.to)}</dd>
        </div>
      </dl>
      <p className="report-unread">
        {reading.unread === 0
          ? "We could judge every message."
          : `We could not judge ${count(reading.unread, "message")}: logs, code or a language other than English.`}{" "}
        Private messages are not part of this.
      </p>
      {keepers.length > 0 && (
        <p className="report-unread">
          We took {keepers.slice(0, 3).join(", ")}
          {keepers.length > 3 && ` and ${keepers.length - 3} more`} as{" "}
          {keepers.length === 1 ? "the person who holds" : "the people who hold"} the keys, and
          never count their messages as pressing.
        </p>
      )}
    </header>
  );
}

function Gain({ reading }: { reading: Reading }) {
  const find = new Map(reading.messages.map((message) => [message.id, message]));
  const people = reading.beneficiaries.slice(0, 5);
  return (
    <section className="gain" aria-labelledby="gain">
      <h2 id="gain" className="display title">
        Who would gain access?
      </h2>
      {people.length === 0 ? (
        <p className="lead report-lead">
          Nobody in particular. No person was put forward by more than one account.
        </p>
      ) : (
        <>
          <ul>
            {people.map(({ name, evidence }) => {
              const authors = new Set(evidence.map((id) => find.get(id)?.author));
              return (
                <li key={name}>
                  <strong>{name}</strong>
                  <span>
                    {count(evidence.length, "message")} from {count(authors.size, "account")} ask
                    you to accept this person's work, or name this person for a role.
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="gain-ask">
            <p>
              <strong>This is a question, not an answer.</strong> People who do good work get
              recommended by others, and may not even know that others are pressing for them.
            </p>
            <p>
              Do you know them from somewhere else? Has somebody you trust worked with them? Would
              they mind waiting two weeks?
            </p>
          </div>
        </>
      )}
    </section>
  );
}

function Next({ level }: { level: Level }) {
  return (
    <section className="report-next" aria-labelledby="next">
      <div>
        <h2 id="next" className="display title">
          {level === "quiet" ? "A quiet day is a good day to plan" : "If you do want help"}
        </h2>
        <p className="lead">
          {level === "quiet"
            ? "The best time to decide who could take over one day is when nobody is asking."
            : "Sharing the work is a good thing. The plan spreads it over months and keeps a second person in the loop."}
        </p>
        <p className="report-jump">
          <Link href="/plan" className="button">
            Make a handover plan
          </Link>
          <Link href="/keys" className="button plain">
            See who publishes it on npm
          </Link>
        </p>
      </div>
      <Art name="clipboard" />
    </section>
  );
}
