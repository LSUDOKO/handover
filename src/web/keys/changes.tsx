import { useState } from "react";
import type { KeyChange } from "../../engine/keys";
import { longDate, number } from "../content/format";
import { PressMark } from "../ui/marks";

const FIRST = 6;

export function Changes({ changes }: { changes: KeyChange[] }) {
  const [all, setAll] = useState(false);
  // The long silences come first, and time decides the rest.
  const ranked = changes.toSorted((a, b) => Number(b.look) - Number(a.look) || b.at - a.at);
  return (
    <section aria-labelledby="changes">
      <h2 id="changes" className="display title">
        When a new account came in
      </h2>
      <ol className="key-changes">
        {(all ? ranked : ranked.slice(0, FIRST)).map((change) => (
          <Change key={change.publisher} change={change} />
        ))}
      </ol>
      {changes.length > FIRST && (
        <button type="button" className="button plain" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${number(changes.length)}`}
        </button>
      )}
    </section>
  );
}

function Change({ change }: { change: KeyChange }) {
  return (
    <li className={change.look ? "key-change look" : "key-change"}>
      <div className="key-change-who">
        <h3>
          <PressMark press="control" />
          {change.publisher}
        </h3>
        <p>
          First published version {change.version} on {longDate(change.at)}.
        </p>
        {change.look ? (
          <p>
            <strong>Worth a look.</strong> Nobody had published for a year or more before that day.
            There is often a good reason, such as somebody bringing an old package back.
          </p>
        ) : (
          <p>The package was active at the time.</p>
        )}
      </div>
      <dl>
        <div>
          <dt>Days without a release before it</dt>
          <dd className="display">{number(change.silence)}</dd>
        </div>
        <div>
          <dt>Dependencies this account added within 90 days</dt>
          <dd>
            <Names of={change.added} />
          </dd>
        </div>
        <div>
          <dt>Releases from those 90 days that were taken down later</dt>
          <dd>
            <Names of={change.removed} />
          </dd>
        </div>
      </dl>
    </li>
  );
}

function Names({ of }: { of: string[] }) {
  if (of.length === 0) return <>None</>;
  return (
    <ul className="key-names">
      {of.slice(0, 12).map((name) => (
        <li key={name}>{name}</li>
      ))}
      {of.length > 12 && <li>and {of.length - 12} more</li>}
    </ul>
  );
}
