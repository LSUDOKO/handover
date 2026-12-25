import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);
CustomEase.create("arrive", "0.16,1,0.3,1");
CustomEase.create("press", "0.75,0,0.2,1");

const MOTION = "(prefers-reduced-motion: no-preference)";

/**
 * Runs an animation only for readers who accept motion, and undoes it afterwards. Starting states
 * belong inside `build`, never in CSS, so that the page is complete when nothing here runs.
 */
export function useMotion(
  scope: RefObject<HTMLElement | null>,
  build: () => void,
  dependencies: unknown[] = [],
) {
  useGSAP(
    () => {
      gsap.matchMedia(scope).add(MOTION, build);
    },
    { scope, dependencies, revertOnUpdate: true },
  );
}

let lenis: Lenis | undefined;

export function startSmoothScroll(): () => void {
  const media = gsap.matchMedia();
  media.add(MOTION, () => {
    const scroller = new Lenis({ autoRaf: false, anchors: true });
    lenis = scroller;
    scroller.on("scroll", ScrollTrigger.update);
    const frame = (seconds: number) => scroller.raf(seconds * 1000);
    gsap.ticker.add(frame);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(frame);
      scroller.destroy();
      lenis = undefined;
    };
  });
  return () => media.revert();
}

export function toTop() {
  lenis?.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}

/** The space for the menu comes from scroll-padding-top on the page. */
export function scrollTo(target: HTMLElement) {
  if (lenis) lenis.scrollTo(target);
  else target.scrollIntoView();
}

export { gsap, ScrollTrigger };
