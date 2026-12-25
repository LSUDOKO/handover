import { lazy, Suspense, useEffect, useRef } from "react";
import { Route, Switch, useLocation } from "wouter";
import { Footer } from "./ui/footer";
import { gsap, startSmoothScroll, useMotion } from "./ui/motion";
import { Nav } from "./ui/nav";
import "./app.css";

const Landing = lazy(() => import("./landing"));
const Check = lazy(() => import("./check"));
const Shared = lazy(() => import("./report/shared"));
const Replay = lazy(() => import("./replay"));
const Keys = lazy(() => import("./keys"));
const Plan = lazy(() => import("./plan"));
const Proof = lazy(() => import("./proof"));
const Missing = lazy(() => import("./missing"));

/** Covers the change of page and leaves at once; it never takes a click or holds anything back. */
function Curtain() {
  const [path] = useLocation();
  const curtain = useRef<HTMLDivElement>(null);
  const last = useRef(path);
  useMotion(curtain, () => {
    if (last.current === path) return;
    last.current = path;
    gsap.fromTo(
      curtain.current,
      { yPercent: 0, y: 0 },
      { yPercent: -101, duration: 0.7, ease: "press" },
    );
  }, [path]);
  return <div ref={curtain} className="curtain" aria-hidden="true" />;
}

export function App() {
  useEffect(startSmoothScroll, []);
  return (
    <>
      <a href="#content" className="button skip">
        Skip to the content
      </a>
      <Nav />
      <main id="content" tabIndex={-1}>
        <Suspense fallback={null}>
          <Switch>
            <Route path="/" component={Landing} />
            <Route path="/check" component={Check} />
            <Route path="/r/:id" component={Shared} />
            <Route path="/replay" component={Replay} />
            <Route path="/keys" component={Keys} />
            <Route path="/plan" component={Plan} />
            <Route path="/proof" component={Proof} />
            <Route component={Missing} />
          </Switch>
        </Suspense>
      </main>
      <Footer />
      <Curtain />
    </>
  );
}
