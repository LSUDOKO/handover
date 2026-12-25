import type { Conversation } from "../../engine/types";

/** An invented project, for people who want to see a report before they check their own. */
export async function loadExample(): Promise<Conversation> {
  return (await import("../../../data/example.json")).default as Conversation;
}
