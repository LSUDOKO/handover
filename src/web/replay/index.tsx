import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import type { Conversation, Reading } from "../../engine/types";
import { count, fromIso, longDate, shortDate } from "../content/format";
import { PROOF } from "../content/proof";
import { STORY } from "../content/story";
import { LEVEL } from "../content/words";
import { backend } from "../lib/backend";
import { levelChanges, pressing } from "../report/derive";
import { Quote } from "../report/quote";
import { usePage } from "../ui/page";
import { loadStory } from "./frames";
import { Player } from "./player";
import "./replay.css";

export default function Replay() {
  usePage("The XZ story, month by month | Handover");
  const [story, setStory] = useState<Conversation | "missing">();
  useEffect(() => {
    let current = true;
    loadStory().then(
      (found) => current && setStory(found),
      () => current && setStory("missing"),
    );
    return () => {
      current = false;
    };
  }, []);
  const reading = useMemo(
    () => (story && story !== "missing" ? backend.read(story) : undefined),
    [story],
  );

  return (
    <div className="page replay">
      <header className="wrap replay-head">
        <h1 className="display title" tabIndex={-1}>
          Message by message
        </h1>
        <p className="lead">
          One volunteer looked after XZ Utils in his free time. These are public messages he got, in
          the order he got them. He trusted people who asked for trust, and he was wronged. This
          page is about the pressure, not about him.
        </p>
      </header>
      {reading ? (
        <>
          <div className="replay-stage">
            <Player reading={reading} />
          </div>
          <Alert />
          <Written reading={reading} />
        </>
      ) : (
        <div className="replay-stage replay-loading" role="status">
          {story === "missing"
            ? "The messages did not arrive. Please load this page again."
            : "Fetching the messages"}
        </div>
      )}
    </div>
  );
}

function Alert() {
  const { model, xz } = PROOF;
  return (
    <section className="wrap replay-time" aria-labelledby="alert">
      <h2 id="alert" className="display title">
        It said watch
      </h2>
      <p className="lead">
        On {longDate(fromIso(model.xz.watch))}, Handover reaches watch, the lower of its two alert
        levels. Several accounts pressed at once, and one of them asked for a change of control. It
        never reaches slow down in this story.
      </p>
      <dl>
        <div className="replay-keys">
          <dt>
            days later come{" "}
            <a href={STORY.keysSource} target="_blank" rel="noopener noreferrer">
              the first commits the new co-maintainer merged directly
            </a>
          </dt>
          <dd className="display">{xz.daysBeforeKeys}</dd>
        </div>
        <div>
          <dt>days later the backdoor is reported, on {longDate(fromIso(STORY.disclosure))}</dt>
          <dd className="display">{xz.daysBeforeDisclosure}</dd>
        </div>
      </dl>
      <p className="replay-care">
        We know how this story ends, and he could not. Nobody can say what an alert would have
        changed. It could only have shown him the pressing in one place, and that waiting was
        allowed.
      </p>
    </section>
  );
}

/** The same story as text, for reading at one's own pace. */
function Written({ reading }: { reading: Reading }) {
  const messages = pressing(reading);
  const changes = levelChanges(reading.moments);
  return (
    <section className="wrap replay-written" aria-labelledby="written">
      <h2 id="written" className="display title">
        Read it yourself
      </h2>
      <p className="lead">
        These {count(messages.length, "message")} out of {reading.messageCount} were marked as
        pressing. Not every mark is right: the two from 2021 are friendly notes from a regular
        contributor. The first alert came only when several new accounts pressed at once.
      </p>
      {changes.length > 0 && (
        <ul className="replay-changes">
          {changes.map((change) => (
            <li key={change.at + change.level} className={change.level}>
              {shortDate(change.at)}: {LEVEL[change.level].name.toLowerCase()}
            </li>
          ))}
        </ul>
      )}
      <details>
        <summary className="button plain">Show the messages</summary>
        <ol>
          {messages.map((message) => (
            <li key={message.id}>
              <Quote message={message} />
            </li>
          ))}
        </ol>
      </details>
      <p className="replay-next">
        <Link href="/check" className="button">
          Check a project of your own
        </Link>
        <Link href="/proof">How we measured this</Link>
      </p>
    </section>
  );
}
