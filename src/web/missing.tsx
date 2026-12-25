import { Link } from "wouter";
import { Art } from "./ui/art";
import { usePage } from "./ui/page";
import "./missing.css";

export default function Missing() {
  usePage("Page not found | Handover");
  return (
    <section className="missing wrap page">
      <div>
        <h1 className="display title" tabIndex={-1}>
          This key opens nothing
        </h1>
        <p className="lead">
          There is no page at this address. The link may be old, or a letter may be missing.
        </p>
        <p className="missing-links">
          <Link href="/" className="button">
            Go to the start
          </Link>
          <Link href="/check" className="button plain">
            Check a project
          </Link>
        </p>
      </div>
      <Art name="key" className="missing-key" eager />
    </section>
  );
}
