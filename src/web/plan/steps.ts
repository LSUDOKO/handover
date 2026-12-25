export interface Source {
  name: string;
  url: string;
}

const ALERT: Source = {
  name: "OpenSSF and OpenJS alert",
  url: "https://openssf.org/blog/2024/04/15/open-source-security-openssf-and-openjs-foundations-issue-alert-for-social-engineering-takeovers-of-open-source-projects/",
};
const EDX: Source = {
  name: "Open edX transfer process",
  url: "https://docs.openedx.org/projects/openedx-proposals/en/latest/processes/oep-0055/decisions/0002-maintainership-transfer-process.html",
};
const BASELINE: Source = {
  name: "OSPS Baseline, GV-04.01",
  url: "https://github.com/ossf/security-baseline",
};
const SUCCESSOR: Source = {
  name: "GitHub on successors",
  url: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/maintaining-ownership-continuity-of-your-personal-accounts-repositories",
};

export interface Step {
  id: string;
  /** Days after the start of the plan. */
  day: number;
  title: string;
  text: string;
  /** Nothing when the step is our own suggestion. */
  source?: Source;
}

export const STEPS: Step[] = [
  {
    id: "announce",
    day: 0,
    title: "Say it in public",
    text: "Write in the place where your users read that you are looking for help, and what kind. Nobody should learn about a new maintainer afterwards.",
    source: EDX,
  },
  {
    id: "login",
    day: 0,
    title: "Turn on two-factor login",
    text: "For the code host, the package registry and the email address behind both. Ask the same of anybody who gets access later.",
    source: ALERT,
  },
  {
    id: "wait",
    day: 14,
    title: "Wait at least two weeks",
    text: "Give people time to object, to ask, or to offer themselves. Do not make the wait shorter because somebody is in a hurry.",
    source: EDX,
  },
  {
    id: "meet",
    day: 14,
    title: "Meet the person",
    text: "Have a call, or talk to people you know who have worked with them. A shy person can say no to video. You can then ask for more time, or for somebody who vouches by name.",
    source: BASELINE,
  },
  {
    id: "triage",
    day: 21,
    title: "Start with triage rights",
    text: "They sort issues and review patches. They cannot change the code yet.",
  },
  {
    id: "write",
    day: 111,
    title: "Then the right to write",
    text: "After about three months of good work, let them merge. Protect the main branch.",
  },
  {
    id: "second",
    day: 111,
    title: "Keep a second reviewer",
    text: "No change goes in with only one pair of eyes, yours included. Look twice at build scripts and binary files.",
    source: ALERT,
  },
  {
    id: "release",
    day: 201,
    title: "Release rights come last",
    text: "Publishing reaches every user at once. Wait about three more months, and do the first releases together.",
  },
  {
    id: "publish",
    day: 201,
    title: "Limit who can publish",
    text: "As few accounts as possible, each with its own login. Take away rights that nobody uses.",
    source: ALERT,
  },
  {
    id: "successor",
    day: 201,
    title: "Name a successor",
    text: "Choose who takes over if you cannot go on, and tell them. GitHub has a setting for it.",
    source: SUCCESSOR,
  },
  {
    id: "review",
    day: 291,
    title: "Look at the list again",
    text: "Who has access, and who still needs it? Repeat this every few months.",
    source: ALERT,
  },
];
