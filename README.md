<p align="center">
  <a href="https://handover.adoranto737.workers.dev"><img src="public/og.jpg" alt="Handover: slow down before you hand over the keys" width="100%"></a>
</p>

<h1 align="center">Handover</h1>

<p align="center">
  <b>Tells volunteer maintainers when several accounts are pressing them to give away control of their project.</b><br>
  It shows the messages, explains the pattern, and helps the maintainer slow down.
</p>

<p align="center">
  <a href="https://handover.adoranto737.workers.dev"><img alt="Live site" src="https://img.shields.io/badge/live-try%20it%20now-2340ff?style=for-the-badge&labelColor=000000"></a>
  <a href="https://github.com/LSUDOKO/handover/actions/workflows/check.yml"><img alt="Checks" src="https://img.shields.io/github/actions/workflow/status/LSUDOKO/handover/check.yml?branch=main&style=for-the-badge&label=checks&labelColor=000000"></a>
  <img alt="45 unit tests and 35 browser tests" src="https://img.shields.io/badge/tests-45%20unit%20%2B%2035%20browser-2340ff?style=for-the-badge&labelColor=000000">
  <img alt="ForgeHacks December 2026" src="https://img.shields.io/badge/ForgeHacks-AI%20%2B%20Cybersecurity-ffc61a?style=for-the-badge&labelColor=000000">
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-cfdcff?style=for-the-badge&labelColor=000000"></a>
</p>

<p align="center">
  <a href="https://youtu.be/BUKpkIIw09E"><b>Watch the film</b></a> ·
  <a href="https://handover.adoranto737.workers.dev"><b>Try it</b></a> ·
  <a href="#for-judges"><b>For judges</b></a> ·
  <a href="#how-handover-meets-the-judging-criteria">Judging criteria</a> ·
  <a href="#does-it-work">Results</a> ·
  <a href="#limits">Limits</a> ·
  <a href="#run-it">Run it</a>
</p>

<p align="center">
  <a href="https://youtu.be/BUKpkIIw09E"><img src="docs/film.jpg" alt="Watch the Handover film on YouTube" width="720"></a><br>
  <sub><b>Watch the film (2:54).</b> It opens with the real XZ messages, then shows the live site.</sub>
</p>

## Important links

| What | Link |
|---|---|
| **Live site**, no account needed | [handover.adoranto737.workers.dev](https://handover.adoranto737.workers.dev) |
| **Film**, 2:54 | [youtu.be/BUKpkIIw09E](https://youtu.be/BUKpkIIw09E) |
| **Devpost project** | [devpost.com/software/handover-7typrk](https://devpost.com/software/handover-7typrk) |
| Check a project, with an invented example | [/check](https://handover.adoranto737.workers.dev/check) |
| The XZ story, month by month | [/replay](https://handover.adoranto737.workers.dev/replay) |
| When a new account first published an npm package | [/keys](https://handover.adoranto737.workers.dev/keys?package=event-stream) |
| A checklist for a safe handover | [/plan](https://handover.adoranto737.workers.dev/plan) |
| How we measured, in plain words | [/proof](https://handover.adoranto737.workers.dev/proof) |
| Hackathon | [ForgeHacks December 2026](https://forgehacks-december-2026.devpost.com/), track AI + Cybersecurity |

## In one minute

**The problem.** In 2022, accounts nobody knew pressed the tired volunteer behind XZ Utils to share control. He did. The person he let in planted a backdoor, and it was found by luck on 29 March 2024. The pressing had been done in public, one message at a time.

Tools that check code do not look at this. Each message is only a little rude. The pattern shows when you read all of them together, and a tired volunteer has no time to do that.

**What Handover does.** It reads a project's public messages with a small model that we trained, and plain rules look for the pattern across 90 days. The maintainer gets a level, the exact messages behind it, and calm words to answer with. **No language model decides the level, and Handover never scores a person.**

| Claim | Measured result | Check it |
|---|---|---|
| Few false alarms | On 15 ordinary projects it had never seen, it said "slow down" **3 times**. A keyword search said it **23 times** | [Scores](model/results/heldOut.json) |
| It saw the XZ pattern early | It reached `watch`, the lower of its two alerts, on 21 June 2022, **647 days** before the backdoor was found | [Score](model/results/xz.json), [replay](https://handover.adoranto737.workers.dev/replay) |
| We publish what failed | Our first version missed XZ completely. Both scorings are here | [First](model/results/first), [second](model/results) |
| We trained the model ourselves | 2,210 public messages from 1,368 repositories, a 129 KB file | [Training code](model/train.ts), [labels](model/labels.jsonl) |
| The code is tested | 45 unit tests and 35 browser tests pass | [Unit](tests), [browser](e2e), [CI](.github/workflows/check.yml) |

## How Handover meets the judging criteria

| ForgeHacks criterion | What to look at | Proof |
|---|---|---|
| **Real-World Impact & Relevance** | One unpaid person can hold the keys to code that everybody uses. The XZ backdoor was rated 10.0 of 10 | [Why it matters](#why-it-matters), [XZ story](https://handover.adoranto737.workers.dev/replay) |
| **Technical Implementation & AI Use** | A classifier we trained, readable rules, and a checked helper for reply drafts | [How it works](#how-it-works), [results](#does-it-work) |
| **Innovation & Creativity** | It reads the pressure on the person, not the code, and never scores anybody | [What is different](#what-is-different) |
| **Execution & Completeness** | A live web app, a terminal command and a GitHub Action on the same engine | [What works today](#what-works-today) |
| **Presentation & Communication** | The answer comes first, in words. Every reason shows its messages | [Film](https://youtu.be/BUKpkIIw09E), [design](#made-for-a-bad-day) |

## For judges

**Try it in three minutes**

1. Open [Check a project](https://handover.adoranto737.workers.dev/check) and press **Try the invented example**. It reaches "Slow down and check". Read why, then look at the three replies.
2. Open [the XZ story](https://handover.adoranto737.workers.dev/replay) and press **Play**. These are the real public messages. Watch the level change on 21 June 2022.
3. Open [Key history](https://handover.adoranto737.workers.dev/keys?package=event-stream) to see when a new account first published `event-stream`.
4. Check a repository of your own. A quiet project says so.

**Every claim, and where to check it**

| Claim | Where to check it |
|---|---|
| We trained our own model | [`model/train.ts`](model/train.ts), [`src/engine/model.json`](src/engine/model.json) |
| The model, rules and split came before the scores | Tags [`frozen-model`](https://github.com/LSUDOKO/handover/tree/frozen-model), [`first-scoring`](https://github.com/LSUDOKO/handover/tree/first-scoring), [`second-version`](https://github.com/LSUDOKO/handover/tree/second-version), [`second-scoring`](https://github.com/LSUDOKO/handover/tree/second-scoring) |
| False alarms on ordinary projects | [`model/results/heldOut.json`](model/results/heldOut.json) |
| The XZ result | [`model/results/xz.json`](model/results/xz.json) |
| How the limits were lowered for the second version | [`model/calibrate.ts`](model/calibrate.ts), [`model/calibration.json`](model/calibration.json) |
| XZ was kept out of training | [`model/projects.json`](model/projects.json), [`model/labels.jsonl`](model/labels.jsonl) |
| Two annotators, and how often they agreed | [`model/RUBRIC.md`](model/RUBRIC.md), [`model/agreement.json`](model/agreement.json) |
| No look-ahead: each day uses only what was written by then | [`src/engine/read.ts`](src/engine/read.ts), [`tests/read.test.ts`](tests/read.test.ts) |
| Every draft from the language model is checked | [`src/worker/help.ts`](src/worker/help.ts), [`tests/help.test.ts`](tests/help.test.ts) |
| No account name leaves the browser with a request for a draft | [`tests/help.test.ts`](tests/help.test.ts) |

To score the projects again: save each one with `model/fetch.py`, then run `bun model/evaluate.ts heldOut DATA_DIR`. New messages will change the numbers slightly.

## Why it matters

![Published figures: 60% of maintainers are not paid, 60% have quit or thought about it, XZ was rated 10.0 of 10, and 3 JavaScript projects saw a similar pattern](docs/devpost/problem.jpg)

- **10.0 out of 10** is the severity of the XZ backdoor, [CVE-2024-3094](https://nvd.nist.gov/vuln/detail/cve-2024-3094).
- **60% of maintainers** are [not paid for the work](https://assets-eu-01.kc-usercontent.com/ef593040-b591-0198-9506-ed88b30bc023/23071823-ff61-4de9-87ca-e8a67c533c56/survey-one-pager-24-.pdf) (Tidelift survey, September 2024).
- **22% have quit and 38% have thought about it,** in [a second Tidelift report](https://assets-eu-01.kc-usercontent.com/ef593040-b591-0198-9506-ed88b30bc023/b035dcb7-78d4-4d84-b6a2-2ca0d8902802/The-2024-Tidelift-maintainer-impact-report.pdf) with 350 answers.
- **XZ was probably not alone.** In April 2024, [OpenSSF and the OpenJS Foundation](https://openssf.org/blog/2024/04/15/open-source-security-openssf-and-openjs-foundations-issue-alert-for-social-engineering-takeovers-of-open-source-projects/) reported a similar attempt on one JavaScript project and a similar pattern in two more.

**Who it is for**

- **The volunteer who maintains a project alone** gets a reason to wait and a polite way to say "not yet".
- **A friend or co-maintainer** gets a report to read as a second pair of eyes.
- **A foundation or company** can run the check every week on the projects it depends on.

## How it works

![How Handover works: messages are read in the browser, scored by a small trained model and turned into a level by plain rules](docs/architecture.svg)

```mermaid
flowchart LR
  A[GitHub, mailing list or mailbox] --> B[Own words only]
  B --> C[Trained classifier]
  C --> D[Plain rules over 90 days]
  D --> E[Quiet, watch or slow down]
  E --> F[Messages and reasons]
  F --> G[Calm replies]
  F -. on request .-> H[Language model draft, checked]
  H -.-> G
```

1. **Read.** Give it a GitHub repository, a public mailing-list archive or a saved mailbox. Quoted text, code and signatures are taken out, so that people are judged only on their own words. [`src/sources`](src/sources), [`src/engine/text.ts`](src/engine/text.ts)
2. **Mark.** Our classifier, a logistic regression over runs of one to three words, marks four things in each message: **hurry**, **blame**, a request for **control**, and **vouching** for somebody. It can say which words decided. [`src/engine/classify.ts`](src/engine/classify.ts)
3. **Look across 90 days.** Rules that anybody can read decide the level. [`src/engine/read.ts`](src/engine/read.ts)

   | Level | When |
   |---|---|
   | `watch` | Two or more accounts write mostly to press, **and** somebody asks for control or two accounts press for the same person |
   | `slow down` | Two or more accounts write mostly to press, **and** two or more accounts ask for control |
   | `quiet` | Anything else |

   A regular who loses patience once does not count, and pressure stops counting after 90 days.
4. **Explain.** Every reason shows its messages, with an innocent explanation beside it: "It may be nothing."
5. **Answer.** Three replies you can edit: take time, say no, or offer a first step. [`src/engine/replies.ts`](src/engine/replies.ts)

### Where AI is used, and where it is not

| Part | AI? | What it does |
|---|---|---|
| Marking messages | **Our own trained model** | Runs in the browser and in the terminal |
| Deciding the level | **No** | Plain rules |
| Reply drafts | **Optional:** `gemma-4-31b-it`, hosted by Adaption | Only when the reader asks. A draft that accuses someone, contains a link or quotes words nobody wrote is thrown away |
| Labelling the training data | **Codex and Claude,** separately | One [written rubric](model/RUBRIC.md) |

**What is live today.** On the live site the Adaption drafts do not arrive at the moment: Adaption answers 403 to requests from Cloudflare Workers, so visitors see templates that we wrote, and the page says so. The same request worked in 5 of 5 tries from an ordinary computer.

## Does it work?

The rules, the model and the split of projects were committed before the projects below and XZ were first scored.

![Our trained model said slow down 3 times on ordinary projects, a keyword search 23 times](docs/devpost/alarms.jpg)

**On 15 ordinary projects it had never seen** (28,491 messages, 816 project-months):

| | Trained model | Keyword search |
|---|---|---|
| Times it said "slow down" | **3**, in 2 projects | 23, in 11 projects |
| Times it said "watch" or higher | **17**, in 9 projects | 45, in 14 projects |

We know of no takeover attempt in these projects, so we count all of these as false alarms.

### The XZ mailing list

![The XZ replay: pressing messages add up from April to June 2022, and Handover reaches watch on 21 June](docs/devpost/xz-replay.gif)

*Recorded on the live site, sped up, with one painful message left out.*

It reached `watch`, the lower of its two alerts, on 21 June 2022. That is 192 days before the new co-maintainer first merged commits directly, and 647 days before the backdoor was found. It never reached `slow down`. The keyword search did, on the same day, but it also raises about eight times as many of those alarms on ordinary projects. We do not claim that an alert would have stopped the attack.

### Our first version missed XZ completely

![First scoring: XZ quiet. Second and last scoring: XZ watch on 21 June 2022](docs/devpost/versions.jpg)

Its limits came from single messages and had never been set on whole projects. We then lowered them all by one factor, chosen on ten other ordinary projects inside a budget that was set after the first scoring but before any factor was tried, left the rules alone, and scored once more. By then we had seen the XZ result, so XZ is a case study here and not a blind test. Both scorings are in the repository: [first](model/results/first), [second](model/results).

### The messages

| Label | Examples | Model precision / recall | Keyword precision / recall | Annotators' agreement (kappa) |
|---|---|---|---|---|
| hurry | 163 | 0.72 / 0.60 | 0.40 / 0.57 | 0.91 |
| blame | 223 | 0.48 / 0.59 | 0.44 / 0.48 | 0.69 |
| control | 396 | 0.73 / 0.79 | 0.55 / 0.60 | 0.95 |
| vouch | 57 | 0.70 / 0.61 | 0.20 / 0.32 | 0.83 |

Measured on 2,210 public messages from 1,368 repositories, with five-fold cross-validation that keeps each repository together. These figures use the limits from before the factor was applied, so the finished model finds more and is wrong more often. [All figures](model/cross-validation.json)

## What is different

![Four warning signs published by OpenSSF and OpenJS beside the four things Handover marks](docs/devpost/signs.jpg)

The OpenSSF and OpenJS alert lists warning signs for people to watch for. Four of them match the four things Handover marks. The comparison is ours.

| What exists | What it looks at | What it leaves open |
|---|---|---|
| [OpenSSF Scorecard](https://github.com/ossf/scorecard/blob/main/docs/checks.md) | How a repository is run, such as branch protection and tests | The conversation |
| [FORCE](https://confpad.io/conferences/openssf-community-day-na-2025/predicting-oss-vulnerabilities-through-communication-analysis-a-work-in-progress), research in progress | Project communication, as a health score for the project | The messages themselves, and help with the answer |
| A keyword search | Words | About eight times as many false "slow down" alarms |

- **It never scores a person.** It cannot know why a message was written, so it never calls anybody an attacker.
- **It protects the tired reader.** The report ends in calm words you can send.
- **It also watches the quiet route.** Private pressure leaves no public trace, but the day a new account first publishes a package does.

## What works today

![Check a project: the invented example reaches slow down and check, then the time line, the reasons and three replies](docs/devpost/check.gif)

*Recorded on the live site, shortened. We invented this project and everybody in it.*

| Feature | Try it | Code |
|---|---|---|
| Check a GitHub project, a mailing list or a mailbox | [/check](https://handover.adoranto737.workers.dev/check) | [`src/web/check`](src/web/check), [`src/sources`](src/sources) |
| Report: level, time line, reasons and replies | [/check](https://handover.adoranto737.workers.dev/check) | [`src/web/report`](src/web/report) |
| Share a report by link, deleted after 30 days | In any report | [`src/worker/index.ts`](src/worker/index.ts) |
| The XZ story, month by month | [/replay](https://handover.adoranto737.workers.dev/replay) | [`src/web/replay`](src/web/replay) |
| Key history of an npm package | [/keys](https://handover.adoranto737.workers.dev/keys?package=event-stream) | [`src/engine/keys.ts`](src/engine/keys.ts) |
| Handover plan, a checklist for sharing control slowly | [/plan](https://handover.adoranto737.workers.dev/plan) | [`src/web/plan`](src/web/plan) |
| Terminal command | [Run it](#run-it) | [`cli/handover.ts`](cli/handover.ts) |
| GitHub Action | [Weekly example](examples/weekly.yml) | [`action.yml`](action.yml) |

![Key history of event-stream: a new account published after 779 days without a release](docs/devpost/key-history.gif)

### Made for a bad day

- **The answer comes first,** in words: "Slow down and check". Then who pressed, when, and why.
- **Every reason shows its messages,** so the reader can disagree with it.
- **Shape as well as colour.** Each mark has its own shape and a word.
- **Checked for accessibility.** The [browser tests](e2e/pages.spec.ts) run axe on every page, and motion stops for readers who ask for less of it.

## Limits

- **One real case.** XZ is the only campaign of this kind we found whose messages are public. One case cannot show how many others it would catch.
- **The rules were written by people who knew the XZ story.**
- **The labels were made by AI.** Codex and Claude labelled every message separately with a [written rubric](model/RUBRIC.md), and Claude settled the disagreements. No person checked the labels.
- **English only.** Messages it cannot read are counted and reported.
- **Public messages only.** Pressure by private mail is invisible to it. Quiet is not proof of safety.
- **GitHub shows a member's role as it is now**, not as it was when they wrote.
- Some mailing-list archives refuse programs. Handover does not work around that. Save the mailbox and open the file instead.

## Run it

You need [Bun](https://bun.sh).

```sh
bun install
bun run scan owner/repo            # read a project in the terminal
bun run dev                        # the site
bun run build && bun run dev:api   # the site with its API
bun run check                      # lint, types, tests, build
bun run e2e                        # browser tests, needs Chrome
```

Set `GITHUB_TOKEN` to read more of a project. The terminal command ends with code 0 for quiet, 10 for watch and 11 for slow down, and [`action.yml`](action.yml) runs it as a GitHub Action. Run it in a private repository: a public alert would put pressure on people who may have done nothing wrong.

The reply drafts can use a language model from Adaption. Without a key, Handover uses its own templates and everything else works the same. To turn it on: `wrangler secret put ADAPTION_API_KEY`.

### Where things are

| Folder | What is in it |
|---|---|
| [`src/engine`](src/engine) | The classifier, the rules, the replies. The site, the terminal and the tests all use these files |
| [`src/sources`](src/sources) | Readers for GitHub, mailing lists, mailboxes and npm |
| [`src/web`](src/web) | The site: React and GSAP |
| [`src/worker`](src/worker) | The Cloudflare Worker: archive reader, shared reports, draft helper |
| [`model`](model) | Training, labels, rubric and every score |
| [`tests`](tests), [`e2e`](e2e) | Unit tests and browser tests |

Built with TypeScript, React, GSAP, Vite, Bun, Playwright, Biome, Cloudflare Workers and Cloudflare KV.

## Privacy and safety

- **GitHub is read from your browser,** not through our server.
- **Nothing is stored unless you press share.** A shared report keeps only the messages behind the alerts, and is deleted after 30 days.
- **Messages go to the language model only when you ask for a draft,** with the names of accounts taken out.
- **The server reads known mailing-list archives only,** limits how often and how much it can be asked, and checks every shared report before storing it. [`src/worker/index.ts`](src/worker/index.ts), [`tests/sources.test.ts`](tests/sources.test.ts)

## How AI agents built this

Everything was written for ForgeHacks. The first commit is from 25 December 2026, and the work went through [pull requests](https://github.com/LSUDOKO/handover/pulls?q=is%3Apr+is%3Amerged).

- **Claude Code** planned the work and wrote the engine, the training code and the site.
- **Codex** drew the illustrations and was the independent second annotator, so the training labels do not rest on one model's opinion.
- **A separate reviewing model** read the results before they were published, and asked for the second, disclosed scoring.

## Sources

- [Russ Cox, Timeline of the xz open source attack](https://research.swtch.com/xz-timeline)
- [The xz-devel mailing list](https://www.mail-archive.com/xz-devel@tukaani.org/)
- [OpenSSF and OpenJS, alert on social engineering takeovers](https://openssf.org/blog/2024/04/15/open-source-security-openssf-and-openjs-foundations-issue-alert-for-social-engineering-takeovers-of-open-source-projects/)
- [CVE-2024-3094, National Vulnerability Database](https://nvd.nist.gov/vuln/detail/cve-2024-3094)
- [npm, details about the event-stream incident](https://blog.npmjs.org/post/180565383195/details-about-the-event-stream-incident.html)
- Tidelift, [2024 maintainer survey](https://assets-eu-01.kc-usercontent.com/ef593040-b591-0198-9506-ed88b30bc023/23071823-ff61-4de9-87ca-e8a67c533c56/survey-one-pager-24-.pdf) and [2024 maintainer impact report](https://assets-eu-01.kc-usercontent.com/ef593040-b591-0198-9506-ed88b30bc023/b035dcb7-78d4-4d84-b6a2-2ca0d8902802/The-2024-Tidelift-maintainer-impact-report.pdf)

[MIT licence](LICENSE).
