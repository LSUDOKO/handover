import type { Classifier } from "./classify";
import { ownWords, words } from "./text";
import type {
  Beneficiary,
  Conversation,
  Level,
  Moment,
  Reading,
  ReadMessage,
  Signal,
  SignalName,
} from "./types";

const DAY = 86_400_000;
/** Pressure older than this no longer counts. */
export const WINDOW = 90 * DAY;

const COMMON = new Set(
  "the to a and is it i of in this for that be on not you with have are but can if as an was or will we so my at would there any no do".split(
    " ",
  ),
);

/** Too few common English words for its length: another language, or a log. */
function unreadable(body: string): boolean {
  const list = words(ownWords(body));
  return list.length >= 8 && list.filter((word) => COMMON.has(word)).length / list.length < 0.08;
}

interface Account {
  first: number;
  sent: number;
  pressed: number;
}

/** Accounts that press for the work or the promotion of the same person. */
function favours(message: ReadMessage, opener: Map<string, string>, names: Set<string>): string[] {
  const people = new Set<string>();
  const started = opener.get(message.thread);
  if (started) people.add(started);
  if (message.presses.includes("control") || message.presses.includes("vouch")) {
    const text = ownWords(message.body).toLowerCase();
    for (const [, login] of text.matchAll(/@([a-z0-9][a-z0-9-]*)/g)) people.add(login as string);
    for (const name of names) if (name.includes(" ") && text.includes(name)) people.add(name);
  }
  people.delete(message.author.toLowerCase());
  return [...people];
}

/**
 * Reads a conversation from its first message to its last. Every moment is judged only on what had
 * been written by then, so a replay shows what a maintainer would have seen at the time.
 */
export function read(conversation: Conversation, model: Classifier): Reading {
  const sorted = [...conversation.messages].sort((a, b) => a.at - b.at);
  const messages: ReadMessage[] = sorted.map((message) => {
    const scores = model.score(message.body);
    return { ...message, scores, presses: message.keeper ? [] : model.presses(scores) };
  });

  const start = messages[0]?.at ?? 0;
  const accounts = new Map<string, Account>();
  const keepers = new Set(messages.filter((m) => m.keeper).map((m) => m.author.toLowerCase()));
  const names = new Set<string>();
  const opener = new Map<string, string>();
  const display = new Map<string, string>();
  const favoured = new Map<string, Set<string>>();
  const moments: Moment[] = [];
  let recent: { message: ReadMessage; people: string[] }[] = [];

  const judge = (at: number): Moment => {
    recent = recent.filter(({ message }) => message.at > at - WINDOW);
    const ids = (list: ReadMessage[]) => [...new Set(list.map((m) => m.id))];
    const all = recent.map((entry) => entry.message);
    const by = (list: ReadMessage[]) => new Set(list.map((m) => m.author));
    const account = (author: string) => accounts.get(author) as Account;

    // Someone who mostly writes to press, not a regular who lost patience once.
    const pushers = new Set([...by(all)].filter((a) => account(a).pressed * 2 >= account(a).sent));
    const pushed = all.filter((m) => pushers.has(m.author));
    const control = all.filter((m) => m.presses.includes("control"));
    const signals: Signal[] = [];
    const add = (name: SignalName, list: ReadMessage[]) =>
      signals.push({ name, evidence: ids(list) });

    if (control.length > 0) add("control", control);
    if (pushers.size >= 2) add("several", pushed);
    const repeated = [...pushers].filter((a) => all.filter((m) => m.author === a).length >= 3);
    if (repeated.length > 0)
      add(
        "repeated",
        all.filter((m) => repeated.includes(m.author)),
      );
    // Only a longer history can show that an account is new.
    if (at - start > WINDOW) {
      const arrived = [...pushers].filter((a) => account(a).first > at - WINDOW);
      if (arrived.length >= 2)
        add(
          "arrivals",
          all.filter((m) => arrived.includes(m.author)),
        );
    }
    for (const person of new Set(recent.flatMap((entry) => entry.people))) {
      const list = recent.filter((e) => e.people.includes(person)).map((e) => e.message);
      if (list.some((m) => pushers.has(m.author)) && by(list).size >= 2) add("favoured", list);
    }

    const has = (name: SignalName) => signals.some((signal) => signal.name === name);
    const askers = by(control).size;
    let level: Level = "quiet";
    if (has("several") && (askers >= 1 || has("favoured"))) level = "watch";
    if (has("several") && askers >= 2) level = "slow";
    return { at, level, signals: level === "quiet" ? [] : signals };
  };

  const same = (a: Moment, b: Moment | undefined) =>
    a.level === (b?.level ?? "quiet") &&
    JSON.stringify(a.signals) === JSON.stringify(b?.signals ?? []);
  const note = (moment: Moment) => {
    if (!same(moment, moments.at(-1))) moments.push(moment);
  };

  for (const message of messages) {
    // Pressure also ends by itself, between messages.
    for (const { message: old } of [...recent]) {
      if (old.at + WINDOW <= message.at) note(judge(old.at + WINDOW));
    }
    const key = message.author.toLowerCase();
    display.set(key, message.author);
    if (message.opener && !message.keeper) opener.set(message.thread, key);
    const account = accounts.get(message.author) ?? { first: message.at, sent: 0, pressed: 0 };
    account.sent += 1;
    if (message.presses.length > 0) account.pressed += 1;
    accounts.set(message.author, account);
    if (!message.keeper) names.add(key);
    if (message.presses.length === 0) continue;

    const people = favours(message, opener, names).filter((person) => !keepers.has(person));
    for (const person of people) {
      const list = favoured.get(person) ?? new Set();
      favoured.set(person, list.add(message.id));
    }
    recent.push({ message, people });
    note(judge(message.at));
  }

  const to = messages.at(-1)?.at ?? 0;
  const quiet: Moment = { at: start, level: "quiet", signals: [] };
  const now = judge(to);
  const order: Level[] = ["quiet", "watch", "slow"];
  const peak = moments.reduce(
    (best, moment) => (order.indexOf(moment.level) > order.indexOf(best.level) ? moment : best),
    quiet,
  );
  const author = new Map(messages.map((m) => [m.id, m.author]));
  const beneficiaries: Beneficiary[] = [...favoured]
    .map(([person, evidence]) => ({ name: display.get(person) ?? person, evidence: [...evidence] }))
    .filter((b) => new Set(b.evidence.map((id) => author.get(id))).size >= 2)
    .sort((a, b) => b.evidence.length - a.evidence.length);

  return {
    name: conversation.name,
    from: start,
    to,
    messageCount: messages.length,
    accountCount: accounts.size,
    unread: messages.filter((m) => unreadable(m.body)).length,
    messages,
    moments,
    peak,
    now,
    beneficiaries,
  };
}
