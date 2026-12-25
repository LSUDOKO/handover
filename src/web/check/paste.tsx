import { type DragEvent, useRef, useState } from "react";

/** A thread as text, or an mbox file. Nothing leaves the browser. */
export function Paste({ onText }: { onText: (text: string) => void }) {
  const [text, setText] = useState("");
  const [over, setOver] = useState(false);
  const [note, setNote] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const open = async (chosen: File | undefined) => {
    if (!chosen) return;
    setNote(`Reading ${chosen.name}`);
    try {
      onText(await chosen.text());
      setNote("");
    } catch {
      setNote("Your browser could not open that file. Try to paste the text.");
    }
  };
  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    open(event.dataTransfer.files[0]);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: dropping is an extra; the button below does the same.
    <div
      className={over ? "paste over" : "paste"}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
    >
      <div className="field">
        <label htmlFor="thread">Or paste a thread, or drop an mbox file here</label>
        <textarea
          id="thread"
          rows={6}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Ann (2024-05-01): Any news on this?"
          aria-describedby="thread-hint"
          data-lenis-prevent
        />
      </div>
      <p id="thread-hint" className="hint">
        For conversations without a public link. We read it in this tab and send nothing unless you
        ask for reply drafts or share the report.
      </p>
      <div className="paste-choice">
        <button
          type="button"
          className="button"
          onClick={() => (text.trim() ? onText(text) : setNote("Paste a thread first."))}
        >
          Read this text
        </button>
        <button type="button" className="button plain" onClick={() => file.current?.click()}>
          Choose a file
        </button>
        <input
          ref={file}
          type="file"
          accept=".mbox,.mbx,.txt,.eml,application/mbox,text/plain"
          hidden
          aria-label="Mailbox file"
          onChange={(event) => {
            open(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>
      <p role="status">{note}</p>
    </div>
  );
}
