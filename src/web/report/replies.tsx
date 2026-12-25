import { useEffect, useId, useState } from "react";
import type { Reading } from "../../engine/types";
import { backend } from "../lib/backend";
import type { Help, Reply } from "../lib/contract";
import { CopyButton } from "../ui/copy";
import "./replies.css";

type State =
  | { is: "asking" }
  | { is: "writing" }
  | { is: "ready"; help: Help }
  | { is: "failed"; why: string };

interface Props {
  reading: Reading;
  /** The conversation is not public, so nothing is sent before the reader agrees. */
  confidential?: boolean;
}

export function Replies({ reading, confidential }: Props) {
  const [state, setState] = useState<State>({ is: confidential ? "asking" : "writing" });
  const [attempt, setAttempt] = useState(confidential ? 0 : 1);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new attempt asks again.
  useEffect(() => {
    if (attempt === 0) return;
    let current = true;
    setState({ is: "writing" });
    backend.help(reading).then(
      (help) => current && setState({ is: "ready", help }),
      (error: Error) => current && setState({ is: "failed", why: error.message }),
    );
    return () => {
      current = false;
    };
  }, [reading, attempt]);

  if (state.is === "asking")
    return (
      <div className="replies-state">
        <p>
          We can draft replies for you. For that, up to 12 of the messages quoted on this page go to
          a language model, with the names of accounts taken out. So far nothing you pasted has left
          this tab.
        </p>
        <button type="button" className="button" onClick={() => setAttempt(1)}>
          Draft replies
        </button>
      </div>
    );
  if (state.is === "failed")
    return (
      <div role="alert" className="replies-state">
        <p>We could not write the drafts. {state.why}</p>
        <button type="button" className="button" onClick={() => setAttempt(attempt + 1)}>
          Try again
        </button>
      </div>
    );
  if (state.is === "writing")
    return (
      <p role="status" className="replies-state">
        Writing a short summary and drafts you can send.
      </p>
    );

  const { summary, replies, by } = state.help;
  return (
    <div className="replies">
      <div className="replies-summary">
        <p className="lead">{summary}</p>
        <p className="hint">
          {by === "model"
            ? "A language model wrote this summary and the drafts. Check them against the messages before you use them."
            : "We filled in this summary and the drafts from our own templates. No language model was used."}
        </p>
      </div>
      <ul>
        {replies.map((reply) => (
          <Draft key={reply.kind + reply.title} reply={reply} />
        ))}
      </ul>
    </div>
  );
}

function Draft({ reply }: { reply: Reply }) {
  const id = useId();
  const [text, setText] = useState(reply.text);
  return (
    <li className="draft">
      <label htmlFor={id} className="display">
        {reply.title}
      </label>
      <textarea
        id={id}
        value={text}
        rows={Math.min(12, Math.max(5, Math.ceil(text.length / 42) + 1))}
        onChange={(event) => setText(event.target.value)}
        data-lenis-prevent
      />
      <CopyButton text={() => text} name="Copy this reply" />
    </li>
  );
}
