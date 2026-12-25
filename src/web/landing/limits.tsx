import { useRef } from "react";
import { gsap, useMotion } from "../ui/motion";
import "./limits.css";

const LIMITS = [
  {
    title: "It does not call anybody an attacker",
    text: "It cannot know why someone wrote a message. It shows you what was written, and when.",
  },
  {
    title: "It does not score people",
    text: "It scores single messages. No account gets a rating, a rank or a place on a list.",
  },
  {
    title: "It does not see private mail",
    text: "Pressure in private messages, chats or calls is invisible to it. Quiet here is not proof of quiet.",
  },
  {
    title: "It does not decide for you",
    text: "Sharing the work can be the best thing you ever do for a project. Take the time to do it well.",
  },
];

/** Cards that land on one another while the reader scrolls. */
export function Limits() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, () => {
    const cards = gsap.utils.toArray<HTMLElement>(".limit");
    cards.forEach((card, i) => {
      gsap.from(card, {
        rotate: i % 2 ? -11 : 10,
        ease: "none",
        scrollTrigger: { trigger: card, start: "top bottom", end: "top 32%", scrub: 0.4 },
      });
    });
  });
  return (
    <section className="limits" ref={root} aria-labelledby="limits">
      <div className="limits-panel">
        <h2 id="limits" className="display title">
          What it does not do
        </h2>
        <ul>
          {LIMITS.map(({ title, text }) => (
            <li key={title} className="limit">
              <h3 className="display">{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
