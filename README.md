# Handover

**Handover tells volunteer maintainers when several accounts are pressing them to give away control of their project.** It shows the messages, explains the pattern, and helps the maintainer slow down.

**Live: https://handover.adoranto737.workers.dev** No account needed. Start with [the story of XZ Utils](https://handover.adoranto737.workers.dev/replay), or [check a project](https://handover.adoranto737.workers.dev/check).

[![Handover: slow down before you hand over the keys](public/og.jpg)](https://handover.adoranto737.workers.dev)

In 2022, accounts nobody knew pressed the tired volunteer behind XZ Utils to share control. He did. The person he let in planted a backdoor, and it was found by luck on 29 March 2024. The pressing had been done in public, one message at a time.

Tools that check code do not look at this. Each message is only a little rude. The pattern shows when you read all of them together, and a tired volunteer has no time to do that.

## What it does

1. Give it a GitHub repository, a public mailing-list archive, or a saved mailbox.
2. A small model that we trained marks four things in every message: **hurry**, **blame**, a request for **control**, and **vouching** for somebody.
3. Plain rules look across 90 days. Do several accounts press? Did they arrive only to press? Do they ask for the keys?
4. You get one of three levels, `quiet`, `watch` or `slow down`, with the exact messages behind it and calm replies you can edit.

It also has a [checklist for handing over a project safely](src/web/plan), and shows when a new account first published an npm package.

Handover never scores a person and never says that somebody is an attacker. It cannot know why a message was written.

![How Handover works](docs/architecture.svg)

## Does it work?

The rules, the model and the split of projects were committed before the projects below and XZ were first scored.

**On 15 ordinary projects it had never seen** (28,491 messages, 816 project-months):

| | Trained model | Keyword search |
|---|---|---|
| Times it said "slow down" | **3**, in 2 projects | 23, in 11 projects |
| Times it said "watch" or higher | **17**, in 9 projects | 45, in 14 projects |

We know of no takeover attempt in these projects, so we count all of these as false alarms.

**On the XZ mailing list** it reached `watch`, the lower of its two alerts, on 21 June 2022. That is 192 days before the new co-maintainer first merged commits directly, and 647 days before the backdoor was found. It never reached `slow down`. The keyword search did, on the same day, but it also raises about eight times as many of those alarms on ordinary projects.

**Our first version missed XZ completely.** Its limits came from single messages and had never been set on whole projects. We then lowered them all by one factor, chosen on ten other ordinary projects inside a budget that was set after the first scoring but before any factor was tried, left the rules alone, and scored once more. By then we had seen the XZ result, so XZ is a case study here and not a blind test. Both scorings are in the repository: [first](model/results/first), [second](model/results).

### The messages

| Label | Examples | Model precision / recall | Keyword precision / recall |
|---|---|---|---|
| hurry | 163 | 0.72 / 0.60 | 0.40 / 0.57 |
| blame | 223 | 0.48 / 0.59 | 0.44 / 0.48 |
| control | 396 | 0.73 / 0.79 | 0.55 / 0.60 |
| vouch | 57 | 0.70 / 0.61 | 0.20 / 0.32 |

Measured on 2,210 public messages from 1,368 repositories, with five-fold cross-validation that keeps each repository together. These figures use the limits from before the factor was applied, so the finished model finds more and is wrong more often.

## Limits

- **One real case.** XZ is the only campaign of this kind we found whose messages are public. One case cannot show how many others it would catch.
- **The rules were written by people who knew the XZ story.**
- **The labels were made by AI.** Codex and Claude labelled every message separately with a [written rubric](model/RUBRIC.md), and Claude settled the disagreements. Their agreement (Cohen's kappa) was 0.95 for control, 0.91 for hurry, 0.83 for vouch and 0.69 for blame. No person checked the labels.
- **English only.** Messages it cannot read are counted and reported.
- **Public messages only.** Pressure by private mail is invisible to it. Quiet is not proof of safety.
- **GitHub shows a member's role as it is now**, not as it was when they wrote.
- Some mailing-list archives refuse programs. Handover does not work around that. Save the mailbox and open the file instead.

## Run it

```sh
bun install
bun run scan owner/repo            # read a project in the terminal
bun run dev                        # the site
bun run build && bun run dev:api   # the site with its API
bun run check                      # lint, types, tests, build
bun run e2e                        # browser tests
```

Set `GITHUB_TOKEN` to read more of a project. The terminal command ends with code 0 for quiet, 10 for watch and 11 for slow down, and [`action.yml`](action.yml) runs it as a GitHub Action. Run it in a private repository: a public alert would put pressure on people who may have done nothing wrong.

The reply drafts can use a language model from Adaption. Without a key, Handover uses its own templates and everything else works the same. To turn it on: `wrangler secret put ADAPTION_API_KEY`. On the live site the drafts do not arrive at the moment: Adaption answers 403 to requests from Cloudflare Workers, so visitors see the templates. The same request works from an ordinary computer.

## Privacy

GitHub is read from your browser, not through our server. Nothing is stored unless you press share, and a shared report is deleted after 30 days. Messages go to the language model only when you ask for a draft.

## For judges

| Claim | Where to check it |
|---|---|
| We trained our own model | [`model/train.ts`](model/train.ts), [`src/engine/model.json`](src/engine/model.json) |
| The model, rules and split came before the scores | Tags `frozen-model`, `first-scoring`, `second-version`, `second-scoring` |
| False alarms on ordinary projects | [`model/results/heldOut.json`](model/results/heldOut.json) |
| The XZ result | [`model/results/xz.json`](model/results/xz.json) |
| XZ was kept out of training | [`model/projects.json`](model/projects.json), [`model/labels.jsonl`](model/labels.jsonl) |
| No look-ahead: each day uses only what was written by then | [`src/engine/read.ts`](src/engine/read.ts), [`tests/read.test.ts`](tests/read.test.ts) |
| Every draft from the language model is checked | [`src/worker/help.ts`](src/worker/help.ts), [`tests/help.test.ts`](tests/help.test.ts) |

To score the projects again: save each one with `model/fetch.py`, then run `bun model/evaluate.ts heldOut DATA_DIR`. New messages will change the numbers slightly.

## How AI agents built this

Claude Code planned the work and wrote the engine, the training code and the site. Codex drew the illustrations and was the independent second annotator, so the training labels do not rest on one model's opinion. A separate reviewing model read the results before they were published, and asked for the second, disclosed scoring.

## Sources

- [Russ Cox, Timeline of the xz open source attack](https://research.swtch.com/xz-timeline)
- [OpenSSF and OpenJS, alert on social engineering takeovers](https://openssf.org/blog/2024/04/15/open-source-security-openssf-and-openjs-foundations-issue-alert-for-social-engineering-takeovers-of-open-source-projects/)
- [The xz-devel mailing list](https://www.mail-archive.com/xz-devel@tukaani.org/)

MIT licence.
