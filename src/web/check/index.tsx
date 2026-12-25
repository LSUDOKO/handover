import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import type { Conversation, Reading } from "../../engine/types";
import { loadExample } from "../content/example";
import { backend } from "../lib/backend";
import type { Progress } from "../lib/contract";
import { Report } from "../report";
import { toTop } from "../ui/motion";
import { usePage } from "../ui/page";
import { SourceForm } from "../ui/source-form";
import { Paste } from "./paste";
import { Reading as ReadingNow } from "./reading";
import "./check.css";

type State =
  | { is: "asking"; failed?: { why: string; at: "source" | "paste" } }
  | { is: "reading"; what: string; progress: Progress }
  | { is: "done"; reading: Reading; note?: string; confidential?: boolean };

type About = { note?: string; confidential?: boolean };

const TITLES = {
  asking: "Check a project | Handover",
  reading: "Reading | Handover",
  done: "Report | Handover",
};

export default function Check() {
  const [state, setState] = useState<State>({ is: "asking" });
  const [keepers, setKeepers] = useState("");
  // Lives in this component only: never in the address, in storage or in a report.
  const [token, setToken] = useState("");
  const [, go] = useLocation();
  const wanted = new URLSearchParams(useSearch()).get("source") ?? "";
  const running = useRef<{ source: string; stop: AbortController } | null>(null);
  usePage(TITLES[state.is]);

  const options = useRef({ keepers, token });
  options.current = { keepers, token };
  const settings = useCallback(() => {
    const names = options.current.keepers
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean);
    return {
      keepers: names.length > 0 ? names : undefined,
      token: options.current.token.trim() || undefined,
    };
  }, []);

  const finish = useCallback((conversation: Conversation, about: About = {}) => {
    setState({ is: "done", reading: backend.read(conversation), ...about });
    toTop();
  }, []);

  const scan = useCallback(
    async (source: string) => {
      running.current?.stop.abort();
      const stop = new AbortController();
      running.current = { source, stop };
      setState({ is: "reading", what: source, progress: { step: "Starting" } });
      try {
        const conversation = await backend.scan(source, {
          ...settings(),
          signal: stop.signal,
          onProgress: (progress) => {
            if (!stop.signal.aborted) setState({ is: "reading", what: source, progress });
          },
        });
        if (!stop.signal.aborted) finish(conversation);
      } catch (error) {
        if (!stop.signal.aborted)
          setState({ is: "asking", failed: { why: (error as Error).message, at: "source" } });
      }
    },
    [finish, settings],
  );

  // A link such as /check?source=owner/repo starts by itself.
  useEffect(() => {
    if (wanted && running.current?.source !== wanted) scan(wanted);
    if (!wanted) {
      running.current = null;
      setState({ is: "asking" });
    }
    return () => {
      running.current?.stop.abort();
      running.current = null;
    };
  }, [wanted, scan]);

  const ask = (source: string) => {
    if (source === wanted) scan(source);
    else go(`/check?source=${encodeURIComponent(source)}`);
  };
  const cancel = () => {
    running.current?.stop.abort();
    setState({ is: "asking" });
  };
  const again = () => {
    setState({ is: "asking" });
    go("/check");
    toTop();
  };
  const parse = (text: string) => {
    try {
      finish(backend.parse(text, settings()), { confidential: true });
    } catch (error) {
      setState({ is: "asking", failed: { why: (error as Error).message, at: "paste" } });
    }
  };

  if (state.is === "reading")
    return <ReadingNow what={state.what} progress={state.progress} onCancel={cancel} />;

  if (state.is === "done")
    return (
      <div className="wrap page">
        <Report reading={state.reading} note={state.note} confidential={state.confidential} />
        <p className="check-again">
          <button type="button" className="button plain" onClick={again}>
            Check another project
          </button>
        </p>
      </div>
    );

  return (
    <div className="wrap page check">
      <h1 className="display title" tabIndex={-1}>
        Which project?
      </h1>
      <p className="lead">
        Point Handover at a public conversation. It reads the messages in your browser and shows you
        any that press for control.
      </p>
      <div className="check-ways">
        <section className="check-card source-card" aria-label="Read a public project">
          <SourceForm initial={wanted} onCheck={ask}>
            <p className="hint">
              Works with public GitHub projects, single issues, and mailing lists on
              mail-archive.com or Mailman.
            </p>
            {state.failed?.at === "source" && (
              <Failure why={state.failed.why}>
                Check the spelling, try again in a minute, or paste the thread instead.
              </Failure>
            )}
          </SourceForm>
          <Settings keepers={keepers} token={token} onKeepers={setKeepers} onToken={setToken} />
        </section>
        <section className="check-card paste-card" aria-label="Read a file or a pasted thread">
          <Paste onText={parse} />
          {state.failed?.at === "paste" && (
            <Failure why={state.failed.why}>The text stays on this page. Nothing was sent.</Failure>
          )}
        </section>
      </div>
      <section className="check-example" aria-label="See an example">
        <p className="lead">
          No project in mind? Paper Kite is a project we invented, with ten short messages.
        </p>
        <button
          type="button"
          className="button plain"
          onClick={async () =>
            finish(await loadExample(), { note: "We invented this project and everybody in it." })
          }
        >
          Try the invented example
        </button>
        <Link href="/replay">Or read the real XZ story</Link>
      </section>
    </div>
  );
}

function Failure({ why, children }: { why: string; children: ReactNode }) {
  return (
    <div role="alert" className="check-failure">
      <strong>{why}</strong>
      <p>{children}</p>
    </div>
  );
}

interface SettingsProps {
  keepers: string;
  token: string;
  onKeepers: (value: string) => void;
  onToken: (value: string) => void;
}

function Settings({ keepers, token, onKeepers, onToken }: SettingsProps) {
  return (
    <div className="check-settings">
      <div className="field">
        <label htmlFor="keepers">Who holds the keys? (optional)</label>
        <input
          id="keepers"
          value={keepers}
          onChange={(event) => onKeepers(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          aria-describedby="keepers-hint"
        />
        <p id="keepers-hint" className="hint">
          Names or accounts, with commas between them. Their own messages are never counted as
          pressing. A mailing list or a file does not say who they are, so without a name we take
          the person who wrote most, or nobody when several people did.
        </p>
      </div>
      <details>
        <summary>Use a GitHub token for a large project</summary>
        <div className="field">
          <label htmlFor="token">GitHub token</label>
          <input
            id="token"
            type="password"
            value={token}
            onChange={(event) => onToken(event.target.value)}
            autoComplete="off"
            aria-describedby="token-hint"
          />
          <p id="token-hint" className="hint">
            GitHub allows only a few requests an hour without one. A token without any permissions
            is enough. It stays in this tab, goes to GitHub only, and is gone when you close the
            page.
          </p>
        </div>
      </details>
    </div>
  );
}
