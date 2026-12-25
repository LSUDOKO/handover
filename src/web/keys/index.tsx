import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import type { KeyHistory } from "../../engine/keys";
import { count, fromIso, longDate, number } from "../content/format";
import { PUBLISHERS } from "../content/proof";
import { EVENT_STREAM } from "../content/story";
import { backend } from "../lib/backend";
import { Art } from "../ui/art";
import { usePage } from "../ui/page";
import { SourceForm } from "../ui/source-form";
import { Changes } from "./changes";
import { Releases } from "./releases";
import "./keys.css";

type State =
  | { is: "asking" }
  | { is: "fetching"; name: string }
  | { is: "done"; history: KeyHistory }
  | { is: "failed"; why: string };

export default function Keys() {
  usePage("Did the keys move? | Handover");
  const wanted = new URLSearchParams(useSearch()).get("package") ?? "";
  const [, go] = useLocation();
  const [state, setState] = useState<State>({ is: "asking" });
  const [attempt, setAttempt] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new attempt asks again.
  useEffect(() => {
    if (!wanted) {
      setState({ is: "asking" });
      return;
    }
    const stop = new AbortController();
    setState({ is: "fetching", name: wanted });
    backend.keys(wanted, stop.signal).then(
      (history) => {
        if (!stop.signal.aborted) setState({ is: "done", history });
      },
      (error: Error) => {
        if (!stop.signal.aborted) setState({ is: "failed", why: error.message });
      },
    );
    return () => stop.abort();
  }, [wanted, attempt]);

  const ask = (name: string) => {
    if (name === wanted) setAttempt(attempt + 1);
    else go(`/keys?package=${encodeURIComponent(name)}`);
  };

  return (
    <div className="wrap page keys">
      <header className="keys-head">
        <div>
          <h1 className="display title" tabIndex={-1}>
            Did the keys move?
          </h1>
          <p className="lead">
            Private pressure leaves no public trace. The day a new account first publishes a package
            does. Look up any package on npm.
          </p>
        </div>
        <Art name="key" eager />
      </header>

      <div className="keys-ask">
        <SourceForm
          key={wanted}
          initial={wanted}
          onCheck={ask}
          label="npm package"
          placeholder="event-stream"
          empty="Type the name of a package, such as event-stream."
        />
        {wanted !== EVENT_STREAM.package && (
          <button type="button" className="button plain" onClick={() => ask(EVENT_STREAM.package)}>
            Show event-stream
          </button>
        )}
      </div>

      <p className="keys-care">
        <strong>A new publisher is not a warning.</strong> Most are ordinary helpers. We read the
        history of {PUBLISHERS.packages} popular packages: {PUBLISHERS.newPublishers} new accounts
        began to publish there, and {PUBLISHERS.worthALook} of those days came after a year of
        silence. This page shows when it happened. You know the people.
      </p>

      <div aria-live="polite" className="keys-state">
        {state.is === "fetching" && <p>Asking npm about {state.name}</p>}
        {state.is === "failed" && (
          <div className="keys-failed">
            <strong>{state.why}</strong>
            <p>Check the name, or try again in a minute.</p>
          </div>
        )}
        {state.is === "done" && <p className="sr-only">{verdict(state.history)}</p>}
      </div>
      {state.is === "done" && <History key={state.history.name} history={state.history} />}
    </div>
  );
}

function verdict({ name, releases, changes }: KeyHistory): string {
  if (releases.length === 0) return `npm lists no releases of ${name}.`;
  return changes.length === 0
    ? `${name}: the keys have not moved.`
    : `${name}: ${count(changes.length, "account")} began to publish after somebody else had.`;
}

function worthALook(looks: number, all: number): string {
  if (all === 1) return "That day is worth a look.";
  return `${looks === 1 ? "One of these days is" : `${looks} of these days are`} worth a look.`;
}

function History({ history }: { history: KeyHistory }) {
  const { name, releases, changes } = history;
  const first = releases[0];
  const last = releases.at(-1);
  if (!first || !last) return <p className="lead">npm lists no releases of {name}.</p>;
  const looks = changes.filter((change) => change.look).length;

  return (
    <>
      <section aria-labelledby="history">
        <h2 id="history" className="display title keys-name">
          {name}
        </h2>
        <p className="lead">
          {number(releases.length)} {releases.length === 1 ? "release" : "releases"} from{" "}
          {longDate(first.at)} to {longDate(last.at)}.{" "}
          {changes.length > 0 &&
            `${count(changes.length, "account")} began to publish after somebody else had. `}
          {looks > 0 && worthALook(looks, changes.length)}
        </p>
        <Releases history={history} />
      </section>
      {name === EVENT_STREAM.package && <EventStream />}
      {changes.length > 0 ? (
        <Changes changes={changes} />
      ) : (
        <section className="keys-still" aria-labelledby="still">
          <div>
            <h2 id="still" className="display title">
              The keys have not moved
            </h2>
            <p className="lead">
              The same account has published this package since its first release, as far as npm
              says. If you are that account, a quiet day like this is a good one to name a
              successor.
            </p>
          </div>
          <Art name="padlock" />
        </section>
      )}
    </>
  );
}

function EventStream() {
  const day = (date: string) => longDate(fromIso(date));
  return (
    <section className="keys-story" aria-labelledby="story">
      <h2 id="story" className="display">
        What happened here
      </h2>
      <ol>
        <li>
          <time dateTime={EVENT_STREAM.firstPublished}>{day(EVENT_STREAM.firstPublished)}</time>
          <p>
            A new account publishes for the first time. The original maintainer had handed the
            package over in good faith, as many of us would have.
          </p>
        </li>
        <li>
          <time dateTime={EVENT_STREAM.versionPublished}>{day(EVENT_STREAM.versionPublished)}</time>
          <p>Version {EVENT_STREAM.version} follows. npm removed it later.</p>
        </li>
        <li>
          <time dateTime={EVENT_STREAM.reported}>{day(EVENT_STREAM.reported)}</time>
          <p>
            The problem is{" "}
            <a href={EVENT_STREAM.report} target="_blank" rel="noopener noreferrer">
              reported in public
            </a>
            .
          </p>
        </li>
      </ol>
    </section>
  );
}
