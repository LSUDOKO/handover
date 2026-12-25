import { Link } from "wouter";
import { Art } from "./art";
import "./footer.css";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-top">
        <p className="footer-line display">
          <span>Take your time.</span> <span>It is your project.</span>
        </p>
        <Art name="maintainer" className="footer-art" sizes="20rem" />
      </div>
      <div className="footer-bar">
        <div className="wrap footer-links">
          <nav aria-label="Footer">
            <Link href="/check">Check a project</Link>
            <Link href="/replay">The XZ story</Link>
            <Link href="/keys">Key history</Link>
            <Link href="/plan">Handover plan</Link>
            <Link href="/proof">How we measured</Link>
            <a href="https://github.com/LSUDOKO/handover">Source on GitHub</a>
          </nav>
          <p>
            Handover reads public messages and looks for pressure. It does not know who anybody is,
            and it does not say so.
          </p>
        </div>
      </div>
    </footer>
  );
}
