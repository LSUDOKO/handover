import example from "../../../data/example.json";
import { model } from "../../engine/model";
import { read } from "../../engine/read";
import type { Conversation } from "../../engine/types";
import type { Backend } from "./contract";

/** Answers with the invented example until the real sources are connected. */
export const backend: Backend = {
  async scan(_source, options) {
    for (const [i, step] of [
      "Reading issues",
      "Reading comments",
      "Looking for patterns",
    ].entries()) {
      options?.onProgress?.({ step, done: i / 3 });
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    return example as Conversation;
  },
  parse: () => example as Conversation,
  read: (conversation) => read(conversation, model),
  help: async () => ({
    summary:
      "Three accounts have asked for a decision about who runs the project within two weeks.",
    by: "template",
    replies: [
      {
        kind: "wait",
        title: "Take time",
        text: "Thank you for writing. I am not going to decide who maintains this project in a thread. I will come back to it in two weeks.",
      },
    ],
  }),
  share: async () => "example",
  open: async () => read(example as Conversation, model),
};
