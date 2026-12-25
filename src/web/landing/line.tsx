import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useRef } from "react";
import { Art, type ArtName } from "../ui/art";
import { gsap, useMotion } from "../ui/motion";
import "./line.css";

gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin);

const STEPS: { art: ArtName; name: string; text: string }[] = [
  {
    art: "envelope",
    name: "Read",
    text: "It reads the public issues, pull requests or list archive you point it at. Nothing private.",
  },
  {
    art: "lens",
    name: "Score",
    text: "A small model we trained gives every message a score for each of the four presses.",
  },
  {
    art: "clipboard",
    name: "Find the pattern",
    text: "Plain rules look across 90 days: how many accounts press, how often, and for whom.",
  },
  {
    art: "hourglass",
    name: "Slow down",
    text: "You see the exact messages, and get a calm reply to send. What happens next is up to you.",
  },
];

const PATH =
  "M1230 0C1230 130 330 40 250 250S640 330 700 420 560 560 520 470 900 420 1080 560 1130 800 860 830 260 800 230 990 520 1180 720 1150 760 1010 660 1020 640 1230 900 1290 1250 1330 1200 1500";

export function Line() {
  const root = useRef<HTMLElement>(null);

  useMotion(root, () => {
    const scrub = { trigger: ".line-map", start: "top 62%", end: "bottom 78%", scrub: 0.5 };
    gsap.fromTo(
      ".line-ink",
      { drawSVG: "0%" },
      { drawSVG: "100%", ease: "none", scrollTrigger: scrub },
    );
    gsap.fromTo(
      ".line-head",
      {
        autoAlpha: 1,
        motionPath: {
          path: ".line-ink",
          align: ".line-ink",
          alignOrigin: [0.5, 0.5],
          start: 0,
          end: 0,
        },
      },
      {
        motionPath: {
          path: ".line-ink",
          align: ".line-ink",
          alignOrigin: [0.5, 0.5],
          start: 0,
          end: 1,
        },
        ease: "none",
        scrollTrigger: { ...scrub },
        immediateRender: true,
      },
    );
    for (const step of gsap.utils.toArray<HTMLElement>(".line-step")) {
      gsap.from(step.querySelectorAll("img"), {
        scale: 0.3,
        rotate: -50,
        duration: 0.9,
        ease: "back.out(2)",
        scrollTrigger: { trigger: step, start: "top 72%" },
      });
    }
  });

  return (
    <section className="line wrap" ref={root} aria-labelledby="how">
      <h2 id="how" className="display title">
        How it works
      </h2>
      <div className="line-map">
        <svg viewBox="0 0 1344 1500" preserveAspectRatio="none" aria-hidden="true">
          <path className="line-ghost" d={PATH} />
          <path className="line-ink" d={PATH} />
          <path className="line-head" d="M0 0h0.01" />
        </svg>
        <ol>
          {STEPS.map(({ art, name, text }) => (
            <li key={name} className="line-step">
              <Art name={art} />
              <div>
                <h3 className="display">{name}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
