import { useRef } from "react";
import { gsap, useMotion } from "../ui/motion";
import "./ribbon.css";

const LINE = "No answer is owed today \u2022 Ask who they are \u2022 Two weeks is not long \u2022 ";

/** Things a maintainer may say, on a band that moves only while the reader scrolls. */
export function Ribbon() {
  const root = useRef<HTMLDivElement>(null);
  useMotion(root, () => {
    gsap.fromTo(
      ".ribbon textPath",
      { attr: { startOffset: "-2%" } },
      {
        attr: { startOffset: "-52%" },
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      },
    );
  });
  return (
    <div ref={root} className="ribbon-clip">
      <svg className="ribbon" viewBox="0 0 1440 420" aria-hidden="true">
        <path
          id="ribbon-path"
          d="M-60 330C260 120 560 78 860 128S1320 250 1500 150"
          fill="none"
          stroke="var(--cobalt)"
          strokeWidth="118"
        />
        <text dy="24" className="display">
          <textPath href="#ribbon-path" startOffset="-2%">
            {LINE.repeat(5)}
          </textPath>
        </text>
      </svg>
    </div>
  );
}
