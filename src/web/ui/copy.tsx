import { useEffect, useState } from "react";

/** Copies text and says so, or says that the browser refused. */
export function CopyButton({ text, name = "Copy" }: { text: () => string; name?: string }) {
  const [state, setState] = useState<"ready" | "done" | "refused">("ready");
  useEffect(() => {
    if (state === "ready") return;
    const timer = setTimeout(() => setState("ready"), 2500);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <button
      type="button"
      className="button"
      onClick={() =>
        navigator.clipboard.writeText(text()).then(
          () => setState("done"),
          () => setState("refused"),
        )
      }
    >
      <span aria-live="polite">
        {state === "ready" ? name : state === "done" ? "Copied" : "Select it and copy by hand"}
      </span>
    </button>
  );
}
