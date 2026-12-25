import { useEffect } from "react";
import { ScrollTrigger, toTop } from "./motion";

let first = true;
let wentBack = false;
window.addEventListener("popstate", () => {
  wentBack = true;
});

/** Names the page, starts it at the top and moves the focus to its heading. */
export function usePage(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    if (!first) {
      if (!wentBack) toTop();
      document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true });
    }
    first = false;
    wentBack = false;
    // Type sets the height of most sections, so the scroll positions wait for it.
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, []);
}
