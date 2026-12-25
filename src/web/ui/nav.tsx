import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Logo } from "./logo";
import "./nav.css";

const LINKS = [
  ["/replay", "The XZ story"],
  ["/keys", "Key history"],
  ["/plan", "Handover plan"],
  ["/proof", "How we measured"],
] as const;

export function Nav() {
  const [path] = useLocation();
  const [open, setOpen] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page closes the menu.
  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="nav">
      <Link href="/" className="nav-home">
        <Logo />
        <span className="sr-only">Handover, home</span>
      </Link>
      <nav aria-label="Main" className={open ? "nav-links open" : "nav-links"} id="menu">
        {LINKS.map(([href, name]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
            {name}
          </Link>
        ))}
      </nav>
      <div className="nav-end">
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <Link href="/check" className="button nav-check">
          Check a project
        </Link>
      </div>
    </header>
  );
}
