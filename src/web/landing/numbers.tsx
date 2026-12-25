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
            alerts of either level on {ordinary.projects} ordinary projects, in{" "}
            {number(ordinary.messages)} messages. It said slow down {model.slow.times} times.
          </dt>
          <dd className="display">{model.any.times}</dd>
        </div>
        <div>
          <dt>
            alerts from a plain list of keywords on the same projects. It said slow down{" "}
            {keywords.slow.times} times.
          </dt>
          <dd className="display">{keywords.any.times}</dd>
        </div>
      </dl>
      <p>
        <Link href="/proof">How we measured this, and where it falls short</Link>
      </p>
    </section>
  );
}
