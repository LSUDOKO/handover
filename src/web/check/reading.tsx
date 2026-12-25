import type { Progress } from "../lib/contract";
import { Art } from "../ui/art";

interface Props {
  what: string;
  progress: Progress;
  onCancel: () => void;
}

/** The tortoise walks as far as the work has come. */
export function Reading({ what, progress, onCancel }: Props) {
  const known = progress.done !== undefined;
  const done = Math.max(0, Math.min(1, progress.done ?? 0));
  return (
    <section className="reading-now wrap page">
      <h1 className="display title" tabIndex={-1}>
        Reading without hurry
      </h1>
      <p className="lead reading-what">{what}</p>
      <div className={known ? "reading-road" : "reading-road unknown"}>
        <div className="reading-walk" style={{ transform: `translateX(${done * 100}%)` }}>
          <Art name="tortoise" eager sizes="14rem" />
        </div>
        <progress
          aria-label="How far the reading has come"
          max={1}
          value={known ? done : undefined}
        />
      </div>
      <p role="status" className="reading-step">
        {progress.step}
      </p>
      <button type="button" className="button" onClick={onCancel}>
        Stop reading
      </button>
    </section>
  );
}
