import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import type { Reading } from "../../engine/types";
import { backend } from "../lib/backend";
import { usePage } from "../ui/page";
import { Report } from ".";

type State = { is: "opening" } | { is: "open"; reading: Reading } | { is: "failed"; why: string };

export default function Shared() {
  const { id } = useParams<{ id: string }>();
  const [state, setState] = useState<State>({ is: "opening" });
  usePage("A shared report | Handover");

  useEffect(() => {
    let current = true;
    setState({ is: "opening" });
    backend.open(id).then(
      (reading) => current && setState({ is: "open", reading }),
      (error: Error) => current && setState({ is: "failed", why: error.message }),
    );
    return () => {
      current = false;
    };
  }, [id]);

  return (
    <div className="wrap page">
      {state.is === "opening" && (
        <h1 className="display title" tabIndex={-1}>
          Opening the report
        </h1>
      )}
      {state.is === "failed" && (
        <div className="shared-failed">
          <h1 className="display title" tabIndex={-1}>
            This report is not here
          </h1>
          <p className="lead">{state.why}</p>
          <p className="lead">
            Reports are deleted after 30 days. You can check the project again.
          </p>
          <Link href="/check" className="button">
            Check a project
          </Link>
        </div>
      )}
      {state.is === "open" && (
        <Report
          reading={state.reading}
          shared
          note="Somebody shared this report with you. It shows messages, not motives."
        />
      )}
    </div>
  );
}
