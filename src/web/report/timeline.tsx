import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { PRESSES, type Reading, type ReadMessage } from "../../engine/types";
import { count, longDate, shortDate } from "../content/format";
import { PRESS } from "../content/presses";
import { LEVEL } from "../content/words";
import { PressMark } from "../ui/marks";
import { type Change, levelChanges, pressing } from "./derive";
import { Quote } from "./quote";
import { lanes, MARK, months, type Scale, scale } from "./scale";
import "./timeline.css";

const FIRST_LANES = 8;

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

const label = (message: ReadMessage) =>
  `${message.author}, ${longDate(message.at)}: ${message.presses.map((p) => PRESS[p].name.toLowerCase()).join(" and ")}`;

export function Timeline({ reading }: { reading: Reading }) {
  const messages = useMemo(() => pressing(reading), [reading]);
  const changes = useMemo(() => levelChanges(reading.moments), [reading]);
  const [chosen, setChosen] = useState(
    () => messages.find((m) => m.at === reading.peak.at)?.id ?? messages[0]?.id,
  );
  const [all, setAll] = useState(false);
  const [track, width] = useWidth();
  const root = useRef<HTMLDivElement>(null);

  const axis = scale(messages, width);
  const every = lanes(messages, axis, width);
  const shown = all ? every : every.slice(0, FIRST_LANES);
  // The arrow keys follow time, whichever account wrote.
  const order = shown
    .flatMap((lane) => lane.marks.map((mark) => mark.message))
    .sort((a, b) => a.at - b.at);
  const position = Math.max(
    0,
    order.findIndex((message) => message.id === chosen),
  );
  const current = order[position];

  const choose = (index: number, focus: boolean) => {
    const next = order[Math.max(0, Math.min(order.length - 1, index))];
    if (!next) return;
    setChosen(next.id);
    if (focus)
      root.current?.querySelector<HTMLElement>(`[data-mark="${CSS.escape(next.id)}"]`)?.focus();
  };
  const steer = (event: KeyboardEvent) => {
    const to = {
      ArrowRight: position + 1,
      ArrowDown: position + 1,
      ArrowLeft: position - 1,
      ArrowUp: position - 1,
      Home: 0,
      End: order.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    choose(to, true);
  };

  return (
    <div className="timeline" ref={root}>
      <ul className="timeline-key" aria-label="Shapes">
        {PRESSES.map((press) => (
          <li key={press}>
            <PressMark press={press} /> {PRESS[press].name}
          </li>
        ))}
      </ul>
      <div className="timeline-box">
        <div className="timeline-track" ref={track}>
          {width > 0 && (
            <>
              <Months axis={axis} />
              <LevelBand axis={axis} width={width} changes={changes} />
              {/* biome-ignore lint/a11y/useSemanticElements: these buttons are not form fields. */}
              <div
                role="group"
                aria-label="Messages that press, in the order they came. The arrow keys move between them."
              >
                {shown.map((lane) => (
                  <div key={lane.author} className="lane">
                    <p className="lane-name">{lane.author}</p>
                    <div className="lane-marks" style={{ height: lane.rows * MARK }}>
                      {lane.marks.map(({ message, x, row }) => (
                        <button
                          key={message.id}
                          type="button"
                          className="lane-mark"
                          data-mark={message.id}
                          style={{ left: x, top: row * MARK }}
                          aria-label={label(message)}
                          aria-pressed={message.id === current?.id}
                          tabIndex={message.id === current?.id ? 0 : -1}
                          onClick={() => setChosen(message.id)}
                          onKeyDown={steer}
                        >
                          {message.presses.slice(0, 2).map((press) => (
                            <PressMark key={press} press={press} />
                          ))}
                          {message.presses.length > 2 && (
                            <span className="lane-more">+{message.presses.length - 2}</span>
                          )}
                          <span
                            className={x > width / 2 ? "lane-tip left" : "lane-tip"}
                            aria-hidden="true"
                          >
                            {shortDate(message.at)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      {every.length > FIRST_LANES && (
        <button type="button" className="button plain" onClick={() => setAll(!all)}>
          {all ? "Show fewer accounts" : `Show all ${every.length} accounts`}
        </button>
      )}
      {current && (
        <div className="timeline-detail">
          <div className="timeline-steps">
            <button
              type="button"
              className="button plain"
              disabled={position === 0}
              onClick={() => choose(position - 1, false)}
            >
              Earlier
            </button>
            <p>
              Message {position + 1} of {order.length}
            </p>
            <button
              type="button"
              className="button plain"
              disabled={position === order.length - 1}
              onClick={() => choose(position + 1, false)}
            >
              Later
            </button>
          </div>
          <div aria-live="polite">
            <Quote key={current.id} message={current} />
          </div>
        </div>
      )}
      {changes.length > 0 && (
        <div className="changes">
          <h3>When the level changed</h3>
          <ol>
            {changes.map((change) => (
              <li key={change.at + change.level} className={`change ${change.level}`}>
                <strong>{LEVEL[change.level].name}</strong>
                <time dateTime={new Date(change.at).toISOString()}>{longDate(change.at)}</time>
                <p>{change.why}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
      <p className="hint">
        Shown here: {count(messages.length, "message")} that press, from{" "}
        {count(every.length, "account")}. The time line covers {shortDate(messages[0]?.at ?? 0)} to{" "}
        {shortDate(messages.at(-1)?.at ?? 0)}. Marks that would overlap are moved apart.
      </p>
    </div>
  );
}

function Months({ axis }: { axis: Scale }) {
  return (
    <div className="timeline-months" aria-hidden="true">
      {months(axis).map((tick) => (
        <span key={tick.at} style={{ left: tick.x }}>
          {new Date(tick.at).toLocaleDateString("en-GB", {
            month: "short",
            year: "2-digit",
            timeZone: "UTC",
          })}
        </span>
      ))}
    </div>
  );
}

/** How high the level stood at each time: thin when quiet, thick when it says slow down. */
function LevelBand({ axis, width, changes }: { axis: Scale; width: number; changes: Change[] }) {
  const parts = [{ at: axis.from, level: "quiet" as const }, ...changes].map((change, i) => {
    const next = changes[i];
    const start = Math.max(0, axis.x(change.at));
    return { level: change.level, start, size: (next ? axis.x(next.at) : width) - start };
  });
  return (
    <div className="band" aria-hidden="true">
      {parts.map(({ level, start, size }) => (
        <span
          key={`${level}${start}`}
          className={`band-part ${level}`}
          style={{ left: start, width: Math.max(size, 4) }}
        >
          {size > 84 && LEVEL[level].name}
        </span>
      ))}
    </div>
  );
}
