import "./value.css";

/** A measured number, or an honest gap where one will be. */
export function Value({ of }: { of: string | number | null }) {
  if (of === null) return <span className="value-open">being measured</span>;
  return <>{typeof of === "number" ? of.toLocaleString("en-GB") : of}</>;
}
