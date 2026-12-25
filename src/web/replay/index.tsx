import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import type { Conversation, Reading } from "../../engine/types";
import { loadExample } from "../content/example";
import { count, DAY, fromIso, longDate, shortDate } from "../content/format";
import { STORY } from "../content/story";
import { LEVEL } from "../content/words";
import { backend } from "../lib/backend";
import { levelChanges, pressing } from "../report/derive";
import { Quote } from "../report/quote";
import { usePage } from "../ui/page";
import { Value } from "../ui/value";
import { loadStory } from "./frames";
import { Player } from "./player";
import "./replay.css";

export default function Replay() {
  usePage("The XZ story, month by month | Handover");
  const [story, setStory] = useState<{ conversation: Conversation; real: boolean }>();
  useEffect(() => {
    let current = true;
    (async () => {
      const xz = await loadStory();
      const conversation = xz ?? (await loadExample());
      if (current) setStory({ conversation, real: xz !== undefined });
    })();
    return () => {
      current = false;
    };
  }, []);
  const reading = useMemo(() => story && backend.read(story.conversation), [story]);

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
      {story && reading ? (
        <>
          <div className="replay-stage">
            {!story.real && (
              <p className="replay-note">
                The XZ messages are not on this site yet. Until they are, the replay shows Paper
                Kite, a project we invented.
              </p>
            )}
            <Player reading={reading} real={story.real} />
          </div>
          {story.real && <Time reading={reading} />}
          <Written reading={reading} />
        </>
      ) : (
        <div className="replay-stage replay-loading" role="status">
          Fetching the messages
        </div>
      )}
    </div>
  );
}

/** What a warning would have been worth, counted from the first "slow down". */
function Time({ reading }: { reading: Reading }) {
  const changes = levelChanges(reading.moments);
  const watch = changes.find((change) => change.level !== "quiet")?.at;
  const slow = changes.find((change) => change.level === "slow")?.at;
  const days = (date: string | null) =>
    slow === undefined || date === null ? null : Math.round((fromIso(date) - slow) / DAY);
  if (slow === undefined) return null;
  return (
    <section className="wrap replay-time" aria-labelledby="time">
      <h2 id="time" className="display title">
        Time to think
      </h2>
      <p className="lead">
        {watch !== undefined &&
          watch < slow &&
          `The first sign to watch came on ${longDate(watch)}. `}
        On {longDate(slow)}, Handover would have said slow down. It used only what had been written
        by that day.
      </p>
      <dl>
        <div className="replay-keys">
          <dt>days later, the new co-maintainer had control</dt>
          <dd className="display">
            <Value of={days(STORY.keys)} />
          </dd>
        </div>
        <div>
          <dt>days later, the backdoor was reported, on {longDate(fromIso(STORY.disclosure))}</dt>
          <dd className="display">
            <Value of={days(STORY.disclosure)} />
          </dd>
        </div>
      </dl>
      <p className="replay-care">
        We know how this story ends, and he could not. A warning would not have told him who was
        lying. It would have told him that he was allowed to wait.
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
        All {count(messages.length, "message")} that press, out of {reading.messageCount}, with
        links to the originals where we have them.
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
