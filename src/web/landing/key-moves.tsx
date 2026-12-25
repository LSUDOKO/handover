import { useRef } from "react";
import { Link } from "wouter";
import { Art } from "../ui/art";
import { gsap, useMotion } from "../ui/motion";
import "./key-moves.css";

/** The key slides along one account's line and drops to another's. */
export function KeyMoves() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, () => {
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".lines", start: "top 88%", end: "bottom 45%", scrub: 0.5 },
      })
      .from(".lines .early", { scaleX: 0, transformOrigin: "left", duration: 1 }, 0)
      .fromTo(".lines img", { xPercent: -235, yPercent: -62 }, { xPercent: 0, duration: 1 }, 0)
      .to(".lines img", { yPercent: 0, rotate: 90, duration: 0.45, ease: "press" }, 1)
      .from(".lines .late", { scaleX: 0, transformOrigin: "left", duration: 0.7 }, 1.35);
  });
  return (
    <section className="key-moves wrap" ref={root} aria-labelledby="key-moves">
      <div className="key-moves-text">
        <h2 id="key-moves" className="display title">
          Pressure can hide. A moved key cannot.
        </h2>
        <p className="lead">
          Private messages stay private. But npm keeps the day on which a new account first
          published a package. Look one up and see when the keys moved.
        </p>
        <p className="key-moves-links">
          <Link href="/keys" className="button">
            Look up a package
          </Link>
          <Link href="/keys?package=event-stream">See event-stream</Link>
        </p>
      </div>
      <div className="lines" aria-hidden="true">
        <span className="early" />
        <span className="late" />
        <Art name="key" />
      </div>
    </section>
  );
}
