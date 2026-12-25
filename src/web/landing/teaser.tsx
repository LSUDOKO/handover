import { useRef } from "react";
import { Link } from "wouter";
import { Art } from "../ui/art";
import { gsap, useMotion } from "../ui/motion";
import "./teaser.css";

export function Teaser() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, () => {
    // The months close in while the reader comes nearer, and let go at the end.
    gsap
      .timeline({
        scrollTrigger: { trigger: root.current, start: "top 85%", end: "center 45%", scrub: 0.4 },
      })
      .fromTo(
        ".teaser-title span",
        { "--w": "120%" },
        { "--w": "50%", ease: "none", stagger: 0.18 },
      );
  });
  return (
    <section className="teaser" ref={root} aria-labelledby="teaser">
      <div className="teaser-panel">
        <h2 id="teaser" className="display teaser-title">
          <span>One request.</span> <span>Then another.</span> <span>Then more.</span>
        </h2>
        <div className="teaser-side">
          <p className="lead">
            Read the XZ messages in the order they came. See the pressure build month by month, and
            the day a warning would have been there.
          </p>
          <Link href="/replay" className="button plain">
            Watch the XZ story
          </Link>
        </div>
        <Art
          name="desk"
          className="teaser-art"
          sizes="(max-width: 48rem) 90vw, 50vw"
          alt="A maintainer at her desk late in the evening, between two high piles of mail. The key hangs on the wall."
        />
      </div>
    </section>
  );
}
