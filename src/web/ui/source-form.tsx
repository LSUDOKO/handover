import { type ReactNode, useId, useState } from "react";
import "./source-form.css";

interface Props {
  initial?: string;
  onCheck: (source: string) => void;
  label?: string;
  placeholder?: string;
  /** Said when the field is empty. */
  empty?: string;
  /** Extra settings, shown below the field. */
  children?: ReactNode;
}

/** One field and one button: which conversation, or which package, should we read? */
export function SourceForm({
  initial = "",
  onCheck,
  label = "GitHub repository or mailing-list link",
  placeholder = "owner/repo",
  empty = "Type a repository, such as owner/repo, or paste a link to a public list.",
  children,
}: Props) {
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
      <label htmlFor={id}>{label}</label>
      <div className="source-row">
        <input
          id={id}
          name="source"
          value={source}
          onChange={(event) => {
            setSource(event.target.value);
            setMissing(false);
          }}
          placeholder={placeholder}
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
          {empty}
        </p>
      )}
      {children}
    </form>
  );
}
