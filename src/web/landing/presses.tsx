import { useRef } from "react";
import { PRESSES } from "../../engine/types";
import { PRESS } from "../content/presses";
import { Art, type ArtName } from "../ui/art";
import { gsap, useMotion } from "../ui/motion";
import "./presses.css";

const PICTURE: Record<(typeof PRESSES)[number], ArtName> = {
  hurry: "hourglass",
  blame: "megaphone",
  control: "key",
  vouch: "bubble",
};

/** Four cards that pass sideways while the section holds still. Without motion they are a list. */
export function Presses() {
  const root = useRef<HTMLElement>(null);

  useMotion(root, () => {
    const strip = root.current?.querySelector(".strip") as HTMLElement;
    const travel = () => strip.scrollWidth - document.documentElement.clientWidth;
    root.current?.classList.add("sideways");
    root.current?.style.setProperty("--travel", `${travel()}px`);
    const pass = gsap.to(strip, {
      x: () => -travel(),
      ease: "none",
      scrollTrigger: {
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5,
        invalidateOnRefresh: true,
        onRefreshInit: () => root.current?.style.setProperty("--travel", `${travel()}px`),
      },
    });
    for (const picture of gsap.utils.toArray<HTMLElement>(".press-card img")) {
      gsap.fromTo(
        picture,
        { rotate: 14 },
        {
          rotate: -8,
          ease: "none",
          scrollTrigger: {
            trigger: picture,
            containerAnimation: pass,
            start: "left right",
            end: "right left",
            scrub: true,
          },
        },
      );
    }
    return () => root.current?.classList.remove("sideways");
  });

  return (
    <section className="presses" ref={root} aria-labelledby="presses">
      <div className="presses-hold">
        <h2 id="presses" className="display title wrap">
          Four ways to press
        </h2>
        <ul className="strip">
          {PRESSES.map((press) => (
            <li key={press} className={`press-card ${press}`}>
              <Art name={PICTURE[press]} />
              <h3 className="display">{PRESS[press].name}</h3>
              <p className="press-means">{PRESS[press].means}</p>
              <p className="press-sample">
                <span className="sr-only">Invented example: </span>
                {PRESS[press].sample}
              </p>
            </li>
          ))}
          <li className="press-card alone">
            <Art name="mug" />
            <h3 className="display">Alone, none of it is a warning</h3>
            <p className="press-means">
              People get impatient. Friends recommend friends. Handover speaks up only when several
              accounts press at the same time and the talk turns to control.
            </p>
          </li>
        </ul>
        <p className="wrap hint presses-note">The messages on these cards are invented.</p>
      </div>
    </section>
  );
}
