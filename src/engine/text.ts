/** Removes what the writer did not say themselves: quotes, code, logs and signatures. */
export function ownWords(body: string): string {
  return body
    .replace(/\r/g, "")
    .replace(/```[\s\S]*?(```|$)/g, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/`[^`\n]*`/g, " ")
    .replace(/\n-- \n[\s\S]*$/, "")
    .replace(/^On .{4,120}wrote:\s*$/gm, "")
    .split("\n")
    .filter((line) => !/^\s*(>|\||\+{3}|-{3}|@@|diff --git|index [0-9a-f]{7})/.test(line))
    .join("\n")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/<\/?[a-z][^>]*>/gi, " ")
    .trim();
}

const WORDS = /[a-z]+(?:'[a-z]+)?|\d+|[?!]+/g;

/** Splits text into sentences, keeping each one's place so a page can highlight it. */
export function sentences(text: string): string[] {
  return text.match(/[^.!?\n]+[.!?]*/g)?.filter((s) => /[a-z]/i.test(s)) ?? [];
}

export function words(text: string): string[] {
  const plain = text.toLowerCase().replace(/[’‘]/g, "'");
  return (plain.match(WORDS) ?? []).map((word) => {
    if (/^\d/.test(word)) return "#";
    if (word.startsWith("?")) return "?";
    if (word.startsWith("!")) return "!";
    return word;
  });
}

/** One, two and three word runs, once each. */
export function features(text: string): Set<string> {
  const list = words(text);
  const found = new Set<string>();
  for (let i = 0; i < list.length; i++) {
    let run = "";
    for (let n = 0; n < 3 && i + n < list.length; n++) {
      run = n === 0 ? (list[i] as string) : `${run} ${list[i + n]}`;
      found.add(run);
    }
  }
  return found;
}
