import { useState } from "react";
import type { Moment, Reading, ReadMessage } from "../../engine/types";
import { shortDate } from "../content/format";
import { SIGNAL } from "../content/words";
import { scrollTo } from "../ui/motion";
import { Quote } from "./quote";
import "./signals.css";

const FIRST = 4;

/** Each pattern in plain words, with the messages it rests on. A message is quoted in full once. */
export function Signals({ reading, moment }: { reading: Reading; moment: Moment }) {
  const find = new Map(reading.messages.map((message) => [message.id, message]));
  const quoted = new Set<string>();
  return (
    <ol className="signals">
      {moment.signals.map((signal, i) => {
        const messages = signal.evidence.flatMap((id) => find.get(id) ?? []);
        const fresh = messages.filter((message) => !quoted.has(message.id));
        const again = messages.filter((message) => quoted.has(message.id));
        for (const message of fresh) quoted.add(message.id);
        const words = SIGNAL[signal.name];
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: a signal can appear twice, and the list never changes.
          <li key={i} className="signal">
            <div className="signal-words">
              <h3 className="display">{words.title}</h3>
              <p>{words.means}</p>
              <p className="signal-innocent">
                <strong>It may be nothing.</strong> {words.innocent}
              </p>
            </div>
            <Evidence fresh={fresh} again={again} />
          </li>
        );
      })}
    </ol>
  );
}

function Evidence({ fresh, again }: { fresh: ReadMessage[]; again: ReadMessage[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? fresh : fresh.slice(0, FIRST);
  return (
    <div className="signal-evidence">
      {shown.map((message) => (
        <Quote key={message.id} message={message} id={`message-${message.id}`} />
      ))}
      {fresh.length > FIRST && (
        <button type="button" className="button plain" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${fresh.length} messages`}
        </button>
      )}
      {again.length > 0 && (
        <div className="signal-again">
          <p>
            {fresh.length > 0 ? "It also rests on messages above:" : "It rests on messages above:"}
          </p>
          <ul>
            {again.slice(0, 12).map((message) => (
              <li key={message.id}>
                <button
                  type="button"
                  onClick={() => {
                    const target = document.getElementById(`message-${message.id}`);
                    if (!target) return;
                    scrollTo(target);
                    target.focus({ preventScroll: true });
                  }}
                >
                  {message.author}, {shortDate(message.at)}
                </button>
              </li>
            ))}
            {again.length > 12 && <li>and {again.length - 12} more</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
