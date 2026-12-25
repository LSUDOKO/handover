import { useRef } from "react";
import { Link, useLocation } from "wouter";
import { Art } from "../ui/art";
import { gsap, useMotion } from "../ui/motion";
import { SourceForm } from "../ui/source-form";
import "./hero.css";

const PUSHERS = [
  { name: "presser-watch", says: "Any news on this??", tilt: -4 },
  { name: "presser-megaphone", says: "Is this project dead?", tilt: 3 },
  { name: "presser-gift", says: "Just give him access", tilt: -3 },
] as const;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [, go] = useLocation();

  useMotion(root, () => {
    const at = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root.current);
    const word = at(".hero-wide")[0] as HTMLElement;
    const head = at(".hero-head")[0] as HTMLElement;
    const pushers = at(".pusher");
    const tags = at(".hero-tags .tag");
    const calm = getComputedStyle(word).getPropertyValue("--w").trim();
    const wide = Number.parseFloat(calm);
    // On a phone the headline fills the width, so a message goes straight to its place below it.
    const small = matchMedia("(max-width: 48rem)").matches;
    const story = gsap.timeline({ delay: 0.15 });

    const walk = (
      walker: HTMLElement | undefined,
      start: number,
      duration: number,
      from: string,
    ) => {
      if (!walker) return;
      const steps = function (this: gsap.core.Tween) {
        walker.classList.toggle("stepping", Math.floor(this.time() / 0.16) % 2 === 1);
      };
      story.fromTo(
        walker,
        { x: from },
        {
          x: 0,
          duration,
          ease: "power1.out",
          onUpdate: steps,
          onComplete: () => walker.classList.remove("stepping"),
        },
        start,
      );
    };

    walk(at(".maintainer")[0], 0, 1, "-46vw");
    pushers.toReversed().forEach((pusher, i) => {
      const start = 0.45 + i * 0.5;
      const tag = tags[i] as HTMLElement;
      const narrow = wide - ((wide - 50) * (i + 1)) / pushers.length;
      walk(pusher, start, 0.95, "-80vw");
      // Each message takes room from the words until they cannot get any narrower.
      story
        .fromTo(
          tag,
          {
            x: () => -tag.offsetLeft - tag.offsetWidth - 80,
            y: () => (small ? 0 : word.offsetHeight * (0.06 + 0.3 * i) - tag.offsetTop),
            rotate: 0,
          },
          {
            x: () => (small ? 0 : head.offsetWidth * (0.42 - i * 0.16) - tag.offsetLeft),
            duration: 0.5,
            ease: "press",
          },
          start + 0.35,
        )
        .to(word, { "--w": `${narrow}%`, duration: 0.5, ease: "press" }, start + 0.35);
    });
    walk(at(".tortoise")[0], 1.7, 1.35, "-90vw");
    story
      .to(pushers, { x: (i) => -14 * (3 - i), duration: 0.5, ease: "arrive" }, 2.9)
      .to(word, { "--w": calm, duration: 1.3, ease: "elastic.out(1, 0.62)" }, 2.9)
      .to(
        tags,
        {
          x: 0,
          y: 0,
          rotate: (_, tag: HTMLElement) => Number(tag.dataset.tilt),
          duration: 0.9,
          ease: "back.out(1)",
          stagger: 0.05,
        },
        2.95,
      );

    // Scrolling walks her on with the tortoise, and leaves the others behind.
    const all = at(".walker");
    gsap
      .timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: ({ progress }) => {
            const odd = progress > 0 && progress < 1 && Math.floor(progress * 30) % 2 === 1;
            for (const walker of all) walker.classList.toggle("stepping", odd);
          },
        },
      })
      .to(pushers, { xPercent: -70, ease: "none" }, 0)
      .to(at(".tortoise, .maintainer"), { xPercent: 45, ease: "none" }, 0);
  });

  return (
    <section className="hero" ref={root}>
      <div className="hero-head">
        <h1 className="display hero-title" tabIndex={-1}>
          <span className="hero-wide">Slow down</span>{" "}
          <span className="hero-tight">
            before you hand <span>over the keys</span>
          </span>
        </h1>
        <div className="hero-tags" aria-hidden="true">
          {PUSHERS.map(({ name, says, tilt }) => (
            <span key={name} className="tag" data-tilt={tilt}>
              {says}
            </span>
          ))}
        </div>
      </div>
      <div className="hero-ask">
        <SourceForm onCheck={(source) => go(`/check?source=${encodeURIComponent(source)}`)} />
        <p>
          <Link href="/replay">See the story of XZ Utils, month by month</Link>
        </p>
      </div>
      <div className="parade" aria-hidden="true">
        {PUSHERS.map(({ name }) => (
          <div key={name} className={`walker pusher ${name}`}>
            <Art name={name} eager sizes="(max-width: 48rem) 45vw, 26vw" />
          </div>
        ))}
        <div className="walker tortoise">
          <Art name="tortoise" eager sizes="(max-width: 48rem) 40vw, 24vw" />
        </div>
        <div className="walker maintainer">
          <Art name="maintainer" eager sizes="(max-width: 48rem) 40vw, 22vw" />
          <Art name="maintainer-2" className="step" eager sizes="(max-width: 48rem) 40vw, 22vw" />
        </div>
      </div>
    </section>
  );
}
