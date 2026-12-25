import type { Level, Press } from "../../engine/types";
import "./marks.css";

/** Each press has its own shape, so that colour is never the only difference. */
export function PressMark({ press }: { press: Press }) {
  return (
    <svg className="mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {press === "hurry" && <path d="M4 3.500 21 12 4 20.500Z" fill="var(--cobalt)" />}
      {press === "blame" && <path d="M4 4h16v16H4Z" fill="#000" />}
      {press === "vouch" && (
        <circle cx="12" cy="12" r="8" fill="#fff" stroke="var(--cobalt)" strokeWidth="4" />
      )}
      {press === "control" && (
        <path
          d="M7.500 5.500a6.500 6.500 0 1 0 6 9H16V18h3v-3.500h3v-5h-8.500a6.500 6.500 0 0 0-6-4Zm0 4.700a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600Z"
          fill="var(--key)"
          stroke="#000"
          strokeWidth="1.800"
          strokeLinejoin="round"
          fillRule="evenodd"
        />
      )}
    </svg>
  );
}

/** An empty, a half-full and a full circle. */
export function LevelMark({ level }: { level: Level }) {
  return (
    <svg className="mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.500" />
      {level === "watch" && <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" />}
      {level === "slow" && <circle cx="12" cy="12" r="9" fill="currentColor" />}
    </svg>
  );
}
