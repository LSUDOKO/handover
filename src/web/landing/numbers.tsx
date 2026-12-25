import { Link } from "wouter";
import { number } from "../content/format";
import { PROOF } from "../content/proof";
import "./numbers.css";

export function Numbers() {
  const { xz, ordinary, model, keywords } = PROOF;
  return (
    <section className="numbers wrap" aria-labelledby="numbers">
      <h2 id="numbers" className="display title">
        Does it work?
      </h2>
      <dl>
        <div className="numbers-lead">
          <dt>
            days before the new XZ co-maintainer first merged commits directly, Handover reached
            watch, the lower of its two alert levels. It never reached the higher one.
          </dt>
          <dd className="display">{xz.daysBeforeKeys}</dd>
        </div>
        <div>
          <dt>
            times it said slow down on {ordinary.projects} ordinary projects, in{" "}
            {number(ordinary.messages)} messages
          </dt>
          <dd className="display">{model.slow.times}</dd>
        </div>
        <div>
          <dt>times a plain list of keywords said slow down on the same projects</dt>
          <dd className="display">{keywords.slow.times}</dd>
        </div>
      </dl>
      <p>
        <Link href="/proof">How we measured this, and where it falls short</Link>
      </p>
    </section>
  );
}
