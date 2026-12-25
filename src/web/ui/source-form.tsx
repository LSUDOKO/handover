import { type ReactNode, useId, useState } from "react";
import "./source-form.css";

interface Props {
  initial?: string;
  onCheck: (source: string) => void;
  /** Extra settings, shown below the field. */
  children?: ReactNode;
}

/** The one question the site asks: which public conversation should we read? */
export function SourceForm({ initial = "", onCheck, children }: Props) {
  const id = useId();
  const [source, setSource] = useState(initial);
  const [missing, setMissing] = useState(false);

  return (
    <form
      className="source"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const value = source.trim();
        setMissing(value === "");
        if (value) onCheck(value);
      }}
    >
      <label htmlFor={id}>GitHub repository or mailing-list link</label>
      <div className="source-row">
        <input
          id={id}
          name="source"
          value={source}
          onChange={(event) => {
            setSource(event.target.value);
            setMissing(false);
          }}
          placeholder="owner/repo"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={missing || undefined}
          aria-describedby={missing ? `${id}-error` : undefined}
        />
        <button type="submit" className="button">
          Check
        </button>
      </div>
      {missing && (
        <p id={`${id}-error`} className="source-error" role="alert">
          Type a repository, such as owner/repo, or paste a link to a public list.
        </p>
      )}
      {children}
    </form>
  );
}
