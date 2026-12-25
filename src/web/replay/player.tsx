import {
  type CSSProperties,
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Level, Reading } from "../../engine/types";
import { count, DAY, longDate, monthName, span } from "../content/format";
import { STORY } from "../content/story";
import { LEVEL } from "../content/words";
import { Quote } from "../report/quote";
import { LevelMark, PressMark } from "../ui/marks";
import { scrollTo } from "../ui/motion";
import { type Frame, height, isKey, stay, tell, toFrames, weight } from "./frames";
import "./player.css";

const SPEEDS = [1, 2, 4];

export function Player({ reading }: { reading: Reading }) {
  const frames = useMemo(() => toFrames(reading), [reading]);
  const most = useMemo(
    () => Math.max(4, ...frames.map((frame) => weight(reading, frame.at).length)),
    [frames, reading],
  );
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const stage = useRef<HTMLDivElement>(null);

  const frame = frames[index] as Frame;
  const end = index === frames.length - 1;
  const load = weight(reading, frame.at);
  const level = levelAt(frames, index);

  useEffect(() => {
    if (!playing) return;
    if (end) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setIndex(index + 1), stay(frame) / speed);
    return () => clearTimeout(timer);
  }, [playing, end, index, frame, speed]);

  const go = (to: number) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(frames.length - 1, to)));
  };
  const play = () => {
    if (end) setIndex(0);
    if (!playing && stage.current) scrollTo(stage.current);
    setPlaying(!playing);
  };
  // Only while the stage itself has the focus, so that buttons and the slider keep their own keys.
  const steer = (event: KeyboardEvent) => {
    if (event.target !== stage.current) return;
    const act = {
      " ": play,
      ArrowRight: () => go(index + 1),
      ArrowLeft: () => go(index - 1),
      Home: () => go(0),
      End: () => go(frames.length - 1),
    }[event.key];
    if (!act) return;
    event.preventDefault();
    act();
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form fields.
    <div
      ref={stage}
      className={`stage ${level}`}
      role="group"
      aria-label="Replay. Space plays and pauses, the left and right arrow keys step."
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the group takes the keyboard shortcuts.
      tabIndex={0}
      onKeyDown={steer}
    >
      <div className="stage-top">
        <p className="stage-level">
          <LevelMark level={level} />
          {LEVEL[level].name}
        </p>
        <p>
          {load.length === 0
            ? "Nothing has pressed in the last 90 days"
            : `${count(load.length, "message")} pressed in the last 90 days`}
        </p>
      </div>

      <div className="stage-month" style={{ "--load": load.length / most } as CSSProperties}>
        <p className="display">
          {monthName(frame.at)}
          <span className="stage-year">{new Date(frame.at).getUTCFullYear()}</span>
        </p>
        <ul className="slabs" aria-hidden="true">
          {load.map((message) => (
            <li
              key={message.id}
              className={message.presses.includes("control") ? "asks" : undefined}
            >
              {message.presses.slice(0, 2).map((press) => (
                <PressMark key={press} press={press} />
              ))}
              <span>{message.author}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="stage-now">
        <Scene frame={frame} frames={frames} />
      </div>
      <p className="sr-only" role="status">
        {playing && (frame.kind === "message" || frame.kind === "month") ? "" : tell(frame)}
      </p>

      <div className="stage-controls">
        <Strip frames={frames} index={index} />
        <input
          type="range"
          min={0}
          max={frames.length - 1}
          value={index}
          aria-label="Place in the story"
          aria-valuetext={tell(frame)}
          onChange={(event) => go(Number(event.target.value))}
        />
        <div className="stage-buttons">
          <button type="button" className="button stage-play" onClick={play}>
            {playing ? "Pause" : end ? "Play again" : "Play"}
          </button>
          <button
            type="button"
            className="button plain"
            disabled={index === 0}
            onClick={() => go(index - 1)}
          >
            Back
          </button>
          <button
            type="button"
            className="button plain"
            disabled={end}
            onClick={() => go(index + 1)}
          >
            Next
          </button>
          <fieldset className="stage-speed">
            <legend className="sr-only">Speed</legend>
            {SPEEDS.map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="speed"
                  checked={speed === value}
                  onChange={() => setSpeed(value)}
                />
                <span>{value}x</span>
              </label>
            ))}
          </fieldset>
        </div>
      </div>
    </div>
  );
}

function levelAt(frames: Frame[], index: number): Level {
  for (let i = index; i >= 0; i--) {
    const frame = frames[i];
    if (frame?.kind === "level") return frame.change.level;
  }
  return "quiet";
}

function Scene({ frame, frames }: { frame: Frame; frames: Frame[] }) {
  if (frame.kind === "message") {
    const { message } = frame;
    return message.presses.length > 0 ? (
      <Quote key={message.id} message={message} />
    ) : (
      <p className="scene-plain" key={message.id}>
        <strong>{message.author}</strong> wrote on {longDate(message.at)}
        {message.title && `, about "${message.title.slice(0, 90)}"`}. An ordinary message.
      </p>
    );
  }
  if (frame.kind === "month")
    return <p className="scene-plain">Nothing new this month in the messages we have.</p>;

  if (frame.kind === "level") {
    const { change, first } = frame;
    const { name, title } = LEVEL[change.level];
    return (
      <div className="scene-turn" key={frame.at}>
        <p className="display">{first ? `Here Handover reaches ${name}` : title}</p>
        <p className="lead">
          {longDate(frame.at)}. {change.level === "watch" && "The lower of its two alert levels. "}
          {change.why}
        </p>
      </div>
    );
  }
  const alert = frames.find((f) => f.kind === "level" && f.first)?.at;
  const since = alert === undefined ? 0 : (frame.at - alert) / DAY;
  return (
    <div className="scene-turn" key={frame.kind}>
      <p className={frame.kind === "keys" ? "display scene-key" : "display"}>
        {frame.kind === "keys" ? "The keys move" : "The backdoor is found"}
      </p>
      <p className="lead">
        {longDate(frame.at)}.{" "}
        {frame.kind === "keys" ? (
          <>
            These are{" "}
            <a href={STORY.keysSource} target="_blank" rel="noopener noreferrer">
              the first commits the new co-maintainer merged directly
            </a>
            .
          </>
        ) : (
          "It is reported in public."
        )}{" "}
        {since > 0 && `Handover had reached its first alert ${span(since)} before.`}
      </p>
    </div>
  );
}

/** The whole story at a glance: the more a message presses, the taller it stands. */
function Strip({ frames, index }: { frames: Frame[]; index: number }) {
  return (
    <svg
      className="strip-chart"
      viewBox={`0 0 ${frames.length} 1`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {frames.map((frame, i) => (
        <rect
          // biome-ignore lint/suspicious/noArrayIndexKey: frames never move.
          key={i}
          x={i + 0.12}
          width={0.76}
          y={1 - height(frame)}
          height={height(frame)}
          fill={i <= index && isKey(frame) ? "var(--key)" : "currentColor"}
          opacity={i <= index ? 1 : 0.38}
        />
      ))}
    </svg>
  );
}
