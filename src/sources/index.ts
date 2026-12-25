import type { Conversation } from "../engine/types";
import { source } from "./address";
import { archive } from "./archive";
import { github } from "./github";
import { SourceError, type SourceOptions } from "./types";

export { parse } from "./paste";
export { SourceError } from "./types";

export async function scan(input: string, options: SourceOptions = {}): Promise<Conversation> {
  const found = source(input);
  if (!found) {
    throw new SourceError(
      "Handover reads GitHub projects (owner/repo) and mailing lists on mail-archive.com, Mailman 2 (pipermail) and Mailman 3 (hyperkitty).",
    );
  }
  return found.kind === "github"
    ? github(found.repo, found.thread, options)
    : archive(found, options);
}
