import { SplitText } from "gsap/SplitText";
import { useRef } from "react";
import { gsap, useMotion } from "../ui/motion";
import "./statement.css";

gsap.registerPlugin(SplitText);

export function Statement() {
  const root = useRef<HTMLElement>(null);

  useMotion(root, () => {
    SplitText.create(".statement-text", {
      type: "words",
      aria: "none",
      autoSplit: true,
      onSplit: ({ words }) =>
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".statement-text",
              start: "top 78%",
              end: "bottom 52%",
              scrub: 0.4,
            },
          })
          // The words start in a blue that can already be read, and end in black.
          .fromTo(
            words,
            { color: "#5468e8" },
            { color: "#000", duration: 0.5, stagger: 0.12, ease: "none" },
          ),
    });
    gsap.from(".statement .tag", {
      y: -90,
      rotate: 0,
      autoAlpha: 0,
      duration: 0.8,
      ease: "back.out(1.7)",
      stagger: 0.25,
      scrollTrigger: { trigger: ".statement-text", start: "top 45%" },
    });
  });

  return (
    <section className="statement wrap" ref={root} aria-labelledby="xz">
      <h2 id="xz" className="statement-head">
        What happened to XZ Utils
      </h2>
      <div className="statement-body">
        <p className="statement-text">
          In 2022, accounts nobody knew pressed a tired volunteer to share control of a small
          library. He did. The person he let in planted a backdoor, and it was found on 29 March
          2024. The pressing had been done in public, message by message.
        </p>
        <span className="tag" aria-hidden="true">
          Hurry up
        </span>
        <span className="tag" aria-hidden="true">
          You have lost interest
        </span>
        <span className="tag" aria-hidden="true">
          Let him in
        </span>
      </div>
    </section>
  );
}
