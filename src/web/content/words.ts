import type { Level, SignalName } from "../../engine/types";

export const LEVEL: Record<Level, { name: string; title: string; says: string }> = {
  quiet: {
    name: "Quiet",
    title: "All quiet",
    says: "We found no pattern of several accounts pressing for control of this project.",
  },
  watch: {
    name: "Watch",
    title: "Worth a second look",
    says: "More than one account is pressing, either about who runs the project or for one person's work. That can be ordinary. Read the messages before you answer.",
  },
  slow: {
    name: "Slow down",
    title: "Slow down and check",
    says: "Several accounts are pressing, and more than one asks you to share or give up control. There may be a good reason. Nothing has to be decided today.",
  },
};

export const SIGNAL: Record<SignalName, { title: string; means: string; innocent: string }> = {
  control: {
    title: "Somebody asks for control",
    means: "These messages ask you to share the keys to the project, or to give them up.",
    innocent: "People often ask this because they need the project and want it to live.",
  },
  several: {
    title: "Several accounts press at once",
    means: "Two or more accounts that write mostly to press did so within the same 90 days.",
    innocent: "One bad release can make many people impatient in the same week.",
  },
  repeated: {
    title: "The same account keeps pressing",
    means: "At least three pressing messages came from one account within 90 days.",
    innocent: "Somebody who is blocked at work may ask again and again.",
  },
  arrivals: {
    title: "The accounts that press are new here",
    means: "They wrote to this project for the first time less than 90 days before.",
    innocent: "Everybody is new once, and a problem is often what brings people in.",
  },
  favoured: {
    title: "Different accounts press for the same person",
    means: "They ask you to accept one person's work, or name that person for a role.",
    innocent: "Good contributors do get noticed, and other people do speak up for them.",
  },
};
