import { Art } from "../ui/art";
import "./faq.css";

const QUESTIONS = [
  {
    ask: "Is asking for a new maintainer a bad thing?",
    answer:
      "No. It is one of the most useful things a user can ask. Handover speaks up when several accounts press at once and a decision about the keys is being rushed.",
  },
  {
    ask: "What do you keep about me and my project?",
    answer:
      "Your browser does the reading and the scoring. If there is a warning, up to 12 of the messages go to a language model to draft your replies, with account names taken out. A report is stored only if you share it, and only for 30 days.",
  },
  {
    ask: "What is the model, exactly?",
    answer:
      "A small text classifier with one score for each of the four presses. It learned from public messages that two AI annotators, Codex and Claude, had labelled with a written rubric. The alert itself comes from plain rules that you can read in the source.",
  },
  {
    ask: "It told me to slow down. Now what?",
    answer:
      "Nothing has to happen today. Read the messages, send the calm reply, and talk to somebody you trust. If you do want help with the project, use the handover plan.",
  },
  {
    ask: "Can it be wrong?",
    answer:
      "Yes, in both directions. It marks harmless messages, and it misses some that press. A project with many impatient users can look like a campaign, and a careful campaign can stay out of sight. That is why it shows its evidence.",
  },
  {
    ask: "Does it work in my language?",
    answer:
      "Only in English for now. Messages it cannot judge are counted, and the report says how many there were.",
  },
];

export function Faq() {
  return (
    <section className="faq wrap" aria-labelledby="faq">
      <h2 id="faq" className="display title">
        Ask the tortoise
      </h2>
      <div className="faq-list">
        {QUESTIONS.map(({ ask, answer }, i) => (
          <details key={ask} open={i === 0}>
            <summary>{ask}</summary>
            <div className="faq-answer">
              <p>{answer}</p>
              <Art name="tortoise" sizes="5rem" />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
