import { useState } from "react";
import type { ReadMessage } from "../../engine/types";
import { longDate } from "../content/format";
import { PRESS } from "../content/presses";
import { PressMark } from "../ui/marks";
import { webLink } from "./derive";
import "./quote.css";

const LONG = 520;

/** One message, word for word. */
export function Quote({ message, id }: { message: ReadMessage; id?: string }) {
  const [whole, setWhole] = useState(false);
  const link = webLink(message.url);
  const cut = !whole && message.body.length > LONG;
  return (
    <figure className="quote" id={id} tabIndex={id ? -1 : undefined}>
      <figcaption>
        <strong>{message.author}</strong>
        <time dateTime={new Date(message.at).toISOString()}>{longDate(message.at)}</time>
      </figcaption>
      <blockquote>
        {cut ? `${message.body.slice(0, LONG).trimEnd()}\u2026` : message.body}
      </blockquote>
      <div className="quote-foot">
        <ul aria-label="What it presses for">
          {message.presses.map((press) => (
            <li key={press}>
              <PressMark press={press} />
              {PRESS[press].name}
            </li>
          ))}
        </ul>
        {message.body.length > LONG && (
          <button type="button" className="text-button" onClick={() => setWhole(!whole)}>
            {whole ? "Show less" : "Show the whole message"}
          </button>
        )}
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer nofollow">
            Open the original
          </a>
        )}
      </div>
    </figure>
  );
}
