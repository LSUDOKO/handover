import { useId, useState } from "react";
import { shareable } from "../../engine/report";
import type { Reading } from "../../engine/types";
import { count } from "../content/format";
import { backend } from "../lib/backend";
import { CopyButton } from "../ui/copy";
import "./share.css";

type State =
  | { is: "closed" }
  | { is: "asking"; why?: string }
  | { is: "storing" }
  | { is: "stored"; link: string };

/** Says what will be stored before anything is stored. */
export function Share({ reading }: { reading: Reading }) {
  const id = useId();
  const [state, setState] = useState<State>({ is: "closed" });

  const store = () => {
    setState({ is: "storing" });
    backend.share(reading).then(
      (key) => setState({ is: "stored", link: `${location.origin}/r/${encodeURIComponent(key)}` }),
      (error: Error) => setState({ is: "asking", why: error.message }),
    );
  };

  if (state.is === "closed")
    return (
      <button type="button" className="button" onClick={() => setState({ is: "asking" })}>
        Share this report
      </button>
    );
  if (state.is === "stored")
    return (
      <div className="share-box" role="status">
        <div className="field">
          <label htmlFor={id}>Link to this report</label>
          <input id={id} readOnly value={state.link} onFocus={(event) => event.target.select()} />
        </div>
        <CopyButton text={() => state.link} name="Copy the link" />
        <p className="hint">It stops working in 30 days.</p>
      </div>
    );
  const kept = shareable(reading).messages.length;
  return (
    <div className="share-box">
      <h3>Before you share</h3>
      <ul>
        <li>
          We store the result and the {count(kept, "message")} behind the alerts, out of{" "}
          {reading.messageCount} we read. With them go their authors, dates and links, and our
          scores.
        </li>
        <li>Anybody who has the link can read it. We do not list it anywhere.</li>
        <li>It is deleted after 30 days.</li>
        <li>
          It names real accounts, and it does not say why they wrote. Share it with people who help
          you decide, not in public.
        </li>
      </ul>
      {state.is === "asking" && state.why && <p role="alert">It was not stored. {state.why}</p>}
      <div className="share-choice">
        <button type="button" className="button" disabled={state.is === "storing"} onClick={store}>
          {state.is === "storing" ? "Storing" : "Store it and get a link"}
        </button>
        <button type="button" className="button plain" onClick={() => setState({ is: "closed" })}>
          Not now
        </button>
      </div>
    </div>
  );
}
