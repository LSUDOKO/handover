import { Link } from "wouter";
import { PROOF } from "../content/proof";
import { Value } from "../ui/value";
import "./numbers.css";

export function Numbers() {
  const { xz, ordinary } = PROOF;
  return (
    <section className="numbers wrap" aria-labelledby="numbers">
      <h2 id="numbers" className="display title">
        Does it work?
      </h2>
      <dl>
        <div className="numbers-lead">
          <dt>
            days before the keys changed hands, Handover would have said slow down on XZ Utils
          </dt>
          <dd className="display">
            <Value of={xz.daysBeforeKeys} />
          </dd>
        </div>
        <div>
          <dt>ordinary projects it had never seen, read from end to end</dt>
          <dd className="display">
            <Value of={ordinary.projects} />
          </dd>
        </div>
        <div>
          <dt>of those got the highest warning without a good reason</dt>
          <dd className="display">
            <Value of={ordinary.slow} />
          </dd>
        </div>
      </dl>
      <p>
        <Link href="/proof">How we measured this, and where it falls short</Link>
      </p>
    </section>
  );
}
