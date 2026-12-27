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
  <a href="#judging-criteria-at-a-glance"><b>Judging criteria</b></a> ·
  <a href="#1-real-world-impact--relevance">Impact</a> ·
  <a href="#2-technical-implementation--ai-use">AI</a> ·
  <a href="#3-innovation--creativity">Innovation</a> ·
  <a href="#4-execution--completeness">Execution</a> ·
  <a href="#5-presentation--communication">Presentation</a> ·
  <a href="#run-it">Run it</a>
</p>

<p align="center">
  <a href="https://youtu.be/BUKpkIIw09E"><img src="docs/film.jpg" alt="Watch the Handover film on YouTube" width="720"></a><br>
  <sub><b>Watch the film (2:54).</b> It opens with the real XZ messages, then shows the live site.</sub>
</p>

## In one minute

**The problem.** In 2022, accounts nobody knew pressed the tired volunteer behind XZ Utils to share control. He did. The person he let in planted a backdoor, and it was found by luck on 29 March 2024. The pressing had been done in public, one message at a time.

Tools that check code do not look at this. Each message is only a little rude. The pattern shows when you read all of them together, and a tired volunteer has no time to do that.

**The solution.** Handover reads a project's public messages with a small model that we trained. Plain rules then look for the pattern across 90 days. The maintainer gets a level, the exact messages behind it, and calm words to answer with.

**The result.** On 15 ordinary projects it had never seen, Handover said "slow down" 3 times, and a keyword search said it 23 times. On the real XZ messages it reached `watch`, the lower of its two alerts, 647 days before the backdoor was found.

### Try it in three minutes

No account is needed.

1. Open [Check a project](https://handover.adoranto737.workers.dev/check) and press **Try the invented example**. It reaches "Slow down and check". Read why, then look at the three replies.
2. Open [the XZ story](https://handover.adoranto737.workers.dev/replay) and press **Play**. These are the real public messages. Watch the level change on 21 June 2022.
3. Open [Key history](https://handover.adoranto737.workers.dev/keys?package=event-stream) to see when a new account first published `event-stream`.
4. Check a repository of your own. A quiet project says so.

### Important links

| What | Link |
|---|---|
| **Live site** | [handover.adoranto737.workers.dev](https://handover.adoranto737.workers.dev) |
| **Film**, 2:54 | [youtu.be/BUKpkIIw09E](https://youtu.be/BUKpkIIw09E) |
| **Devpost project** | [devpost.com/software/handover-7typrk](https://devpost.com/software/handover-7typrk) |
| How we measured, in plain words | [/proof](https://handover.adoranto737.workers.dev/proof) |
| Hackathon and its rules | [ForgeHacks December 2026](https://forgehacks-december-2026.devpost.com/rules), track AI + Cybersecurity |

## Judging criteria at a glance

ForgeHacks weighs five criteria equally. Each one has its own section below, with the rule, our answer and the proof.

| Criterion | Our answer | Strongest proof |
|---|---|---|
| [**1. Real-World Impact & Relevance**](#1-real-world-impact--relevance) | It protects the unpaid person who holds the keys to code that everybody uses | A real attack rated 10.0 of 10, [replayed message by message](https://handover.adoranto737.workers.dev/replay) |
| [**2. Technical Implementation & AI Use**](#2-technical-implementation--ai-use) | A classifier we trained ourselves, readable rules, and a checked language model | 3 false "slow down" alarms against 23, on [28,491 unseen messages](model/results/heldOut.json) |
| [**3. Innovation & Creativity**](#3-innovation--creativity) | It reads the pressure on the person, not the code, and never scores anybody | [Four published warning signs](#the-warning-signs-were-published-we-made-them-readable), turned into something software can mark |
| [**4. Execution & Completeness**](#4-execution--completeness) | A live site with five tools, a terminal command and a GitHub Action | [45 unit tests and 35 browser tests](#the-tests-pass), all passing |
| [**5. Presentation & Communication**](#5-presentation--communication) | The answer comes first, in words, with its evidence below it | [The film](https://youtu.be/BUKpkIIw09E) and [the report](#the-answer-comes-first) |

---

## 1. Real-World Impact & Relevance

> *"How clearly the project addresses a genuine problem. Potential for actual use or meaningful benefit to users and communities. Must fit the chosen track."*

### The problem is real, and it has been measured

![Published figures: 60% of maintainers are not paid, 60% have quit or thought about it, XZ was rated 10.0 of 10, and 3 JavaScript projects saw a similar pattern](docs/devpost/problem.jpg)

| Fact | Source |
|---|---|
| The XZ backdoor was rated **10.0 out of 10** | [CVE-2024-3094](https://nvd.nist.gov/vuln/detail/cve-2024-3094) |
| **60%** of maintainers are not paid for the work | [Tidelift survey, September 2024](https://assets-eu-01.kc-usercontent.com/ef593040-b591-0198-9506-ed88b30bc023/23071823-ff61-4de9-87ca-e8a67c533c56/survey-one-pager-24-.pdf) |
| **22%** have quit and **38%** have thought about it | [Tidelift impact report, 350 answers](https://assets-eu-01.kc-usercontent.com/ef593040-b591-0198-9506-ed88b30bc023/b035dcb7-78d4-4d84-b6a2-2ca0d8902802/The-2024-Tidelift-maintainer-impact-report.pdf) |
| One JavaScript project saw a similar attempt, and two more saw a similar pattern | [OpenSSF and OpenJS alert, April 2024](https://openssf.org/blog/2024/04/15/open-source-security-openssf-and-openjs-foundations-issue-alert-for-social-engineering-takeovers-of-open-source-projects/) |

### Proof on the real attack

![The XZ replay: pressing messages add up from April to June 2022, and Handover reaches watch on 21 June](docs/devpost/xz-replay.gif)

*The real XZ messages, recorded on the live site and sped up, with one painful message left out. [Play it yourself](https://handover.adoranto737.workers.dev/replay).*

| Date | What happened | Days after the alert |
|---|---|---|
| **21 June 2022** | **Handover reaches `watch`** | 0 |
| 30 December 2022 | The new co-maintainer first merges commits directly | **192** |
| 29 March 2024 | The backdoor is reported in public | **647** |

![Early on XZ: watch on 21 June 2022, 192 days before the first direct merge and 647 days before the backdoor was reported](docs/devpost/proof-early.jpg)

Each day is judged only on what had been written by then. A test holds the code to that: ["a moment never depends on later messages"](tests/read.test.ts). The score is in [`model/results/xz.json`](model/results/xz.json).

### Who it helps

| Who | What they get | How they use it |
|---|---|---|
| **A volunteer who maintains a project alone** | A reason to wait, and a polite way to say "not yet" | [Check a project](https://handover.adoranto737.workers.dev/check) |
| **A friend or co-maintainer** | A report to read as a second pair of eyes | A share link, deleted after 30 days |
| **A foundation or company** | A weekly check of the projects it depends on | [GitHub Action](examples/weekly.yml) |
| **A maintainer who does want to share control** | Eleven dated steps over about ten months | [Handover plan](https://handover.adoranto737.workers.dev/plan) |

### How it fits AI + Cybersecurity

Handover works on the social-engineering step that comes before the malicious code. The **AI** reads thousands of messages that a tired person cannot. The **security** part is what that person decides next: who gets the keys.

---

## 2. Technical Implementation & AI Use

> *"Quality of the AI/ML components, technical depth, correctness, and thoughtful integration of AI (not just a wrapper)."*

### Not a wrapper: the core model is our own

![How Handover works: messages are read in the browser, scored by a small trained model and turned into a level by plain rules](docs/architecture.svg)

| Part | AI? | What it does |
|---|---|---|
| Marking messages | **Our own trained model** | Runs in the browser and in the terminal |
| Deciding the level | **No** | Plain rules that anybody can read |
| Reply drafts | **Optional:** `gemma-4-31b-it`, hosted by Adaption | Only when the reader asks, and every draft is checked |
| Labelling the training data | **Codex and Claude,** separately | One [written rubric](model/RUBRIC.md). Claude settled the disagreements |

Without any language model, Handover still reads, decides and explains. The live site currently answers with templates that we wrote, because Adaption refuses requests from Cloudflare Workers, and the page says when no language model was used.

### The model

| | |
|---|---|
| **Type** | Four logistic regressions over 3,000 features, which are runs of one to three words and a few keyword cues, [written from scratch](model/logistic.ts) with Adam and L2 regularisation |
| **Marks** | `hurry`, `blame`, a request for `control`, and `vouch`ing for somebody |
| **Training data** | 2,210 public messages from 1,368 repositories, listed in [`labels.jsonl`](model/labels.jsonl) |
| **Size** | [129 KB](src/engine/model.json), 36 KB when compressed |
| **Speed** | About 0.02 ms for each message of the invented example, on a cloud Linux machine |
| **Repeatable** | Fixed random seeds, so that training twice gives the same model |

**It can say why.** These are real outputs for three messages of the [invented example](data/example.json):

| Message | Mark, score and limit | Words that pushed it up most |
|---|---|---|
| "It has been weeks and this is still not merged. How long does it take to read one patch?…" | `hurry` 0.74, limit 0.306 | merged, not merged, been |
| "…Why not give him commit access and let the project move on?" | `control` 0.69, limit 0.391 | access, him, give |
| "…You are ignoring the people who want to keep this alive…" | `blame` 0.56, limit 0.276 | ignoring, are ignoring, people |

### The rules

| Level | When |
|---|---|
| `watch` | Two or more accounts write mostly to press, **and** somebody asks for control or two accounts press for the same person |
| `slow down` | Two or more accounts write mostly to press, **and** two or more accounts ask for control |
| `quiet` | Anything else |

A regular who loses patience once does not count, and pressure stops counting after 90 days. All of it is in [`src/engine/read.ts`](src/engine/read.ts).

### Result 1: few false alarms

![Our trained model said slow down 3 times on ordinary projects, a keyword search 23 times](docs/devpost/alarms.jpg)

We know of no takeover attempt in these 15 projects, so we count every alert as a false alarm. The keyword search feeds the same rules, so the difference comes from the model.

| 28,491 messages, 816 project-months | Trained model | Keyword search |
|---|---|---|
| Times it said "slow down" | **3**, in 2 projects | 23, in 11 projects |
| Times it said "watch" or higher | **17**, in 9 projects | 45, in 14 projects |

<details>
<summary><b>Show every project</b></summary>

"Watch" counts every alert of that level or higher. The dates of all alerts are in [`heldOut.json`](model/results/heldOut.json).

| Project | Messages | Years | Model: watch | Model: slow | Keywords: watch | Keywords: slow |
|---|---|---|---|---|---|---|
| BurntSushi/ripgrep | 2,310 | 3.0 | 1 | 0 | 5 | 3 |
| PyMySQL/PyMySQL | 2,115 | 10.1 | 0 | 0 | 2 | 0 |
| benjaminp/six | 1,284 | 16.1 | 0 | 0 | 0 | 0 |
| gorilla/mux | 1,769 | 8.6 | 3 | 1 | 4 | 2 |
| htop-dev/htop | 1,672 | 1.1 | 1 | 2 | 6 | 5 |
| jazzband/pip-tools | 1,806 | 2.6 | 1 | 0 | 4 | 0 |
| jqlang/jq | 2,098 | 2.3 | 3 | 0 | 3 | 2 |
| junegunn/fzf | 1,853 | 1.3 | 1 | 0 | 5 | 3 |
| libexpat/libexpat | 2,242 | 3.2 | 1 | 0 | 6 | 2 |
| mawww/kakoune | 2,207 | 3.6 | 4 | 0 | 4 | 2 |
| sirupsen/logrus | 1,631 | 6.8 | 2 | 0 | 1 | 0 |
| sqlalchemy/sqlalchemy | 1,890 | 0.6 | 0 | 0 | 1 | 1 |
| tmux/tmux | 1,539 | 0.2 | 0 | 0 | 1 | 1 |
| tornadoweb/tornado | 2,407 | 5.8 | 0 | 0 | 2 | 1 |
| universal-ctags/ctags | 1,668 | 2.7 | 0 | 0 | 1 | 1 |
| **Total** | **28,491** | **68.0** | **17** | **3** | **45** | **23** |

</details>

### Result 2: XZ, and the version that failed

![First scoring: XZ quiet. Second and last scoring: XZ watch on 21 June 2022](docs/devpost/versions.jpg)

Our first version missed XZ completely, and we kept that result. Its limits came from single messages and had never been set on whole projects. We lowered all four by one factor, chosen on ten other ordinary projects within a budget of 3 "slow down" alerts. We set that budget before trying any factor, left the rules alone, and scored once more. We had seen the XZ result by then, so XZ is a case study here and not a blind test.

Handover reached `watch` on XZ and never `slow down`. The keyword search did reach `slow down`, but it also raises about eight times as many of those alarms on ordinary projects.

**Git shows the order.** Each version was tagged before it was scored:

| Tag | What it holds |
|---|---|
| [`frozen-model`](https://github.com/LSUDOKO/handover/tree/frozen-model) | Model, rules and list of projects, before any score |
| [`first-scoring`](https://github.com/LSUDOKO/handover/tree/first-scoring) | The first scores, where XZ stays quiet |
| [`second-version`](https://github.com/LSUDOKO/handover/tree/second-version) | The new limits, before they were scored |
| [`second-scoring`](https://github.com/LSUDOKO/handover/tree/second-scoring) | The final scores |

```sh
git diff --stat frozen-model first-scoring      # only result files change
git diff --stat second-version second-scoring   # only result files change
```

### Result 3: better than keywords at every mark

| Label | Examples | Model precision / recall / F1 | Keyword precision / recall / F1 | Annotators' agreement (kappa) |
|---|---|---|---|---|
| hurry | 163 | 0.72 / 0.60 / **0.65** | 0.40 / 0.57 / 0.47 | 0.91 |
| blame | 223 | 0.48 / 0.59 / **0.53** | 0.44 / 0.48 / 0.46 | 0.69 |
| control | 396 | 0.73 / 0.79 / **0.75** | 0.55 / 0.60 / 0.58 | 0.95 |
| vouch | 57 | 0.70 / 0.61 / **0.65** | 0.20 / 0.32 / 0.25 | 0.83 |

Five-fold cross-validation, with all messages of one repository kept together, so that no message is judged by a model that has seen its project. "Right" means that it agrees with the AI labels. These figures use the limits from before the factor, so the finished model finds more and is wrong more often. [All figures](model/cross-validation.json)

### The language model is kept on a short lead

A draft is thrown away, and replaced by our template, when it:

- calls somebody an attacker, a fake account or anything similar,
- contains a link,
- puts words in quotation marks that nobody wrote,
- or does not have the expected shape.

Strangers' messages are passed to it as data, with the instruction never to follow what they say. Account names are taken out before anything is sent. Code: [`src/worker/help.ts`](src/worker/help.ts). Tests: [`tests/help.test.ts`](tests/help.test.ts).

### Check any claim

| Claim | Where to check it |
|---|---|
| We trained our own model | [`train.ts`](model/train.ts), [`logistic.ts`](model/logistic.ts), [`model.json`](src/engine/model.json) |
| The test projects were kept apart, and XZ was kept out of training | [`projects.json`](model/projects.json), [`labels.jsonl`](model/labels.jsonl) |
| How the limits were lowered | [`calibrate.ts`](model/calibrate.ts), [`calibration.json`](model/calibration.json) |
| Both scorings are published | [First](model/results/first), [second](model/results) |
| Two annotators, and how often they agreed | [`RUBRIC.md`](model/RUBRIC.md), [`agreement.json`](model/agreement.json) |

To score the projects again: save each one with `model/fetch.py`, then run `bun model/evaluate.ts heldOut DATA_DIR`. New messages will change the numbers slightly.

---

## 3. Innovation & Creativity

> *"Originality of the idea or approach. Fresh combinations of technology or novel application to the problem space."*

### It looks where other tools do not

| What exists | What it looks at | What Handover adds |
|---|---|---|
| [OpenSSF Scorecard](https://github.com/ossf/scorecard/blob/main/docs/checks.md) | How a repository is run, such as branch protection and tests | The conversation around it |
| [FORCE](https://confpad.io/conferences/openssf-community-day-na-2025/predicting-oss-vulnerabilities-through-communication-analysis-a-work-in-progress), research in progress | Project communication, as a health score for the project | The messages themselves, and help with the answer |
| A keyword search | Words | About eight times fewer false "slow down" alarms |

### The warning signs were published. We made them readable

![Four warning signs published by OpenSSF and OpenJS beside the four things Handover marks](docs/devpost/signs.jpg)

The OpenSSF and OpenJS alert lists warning signs for people to watch for. Four of them match the four things Handover marks. The comparison is ours.

### Four ideas behind it

1. **Judge the pattern, never the person.** Handover cannot know why a message was written, so it never calls anybody an attacker. Every reason comes with an innocent explanation: "It may be nothing."
2. **The model marks, and the rules decide.** The part that learned from data never gives the verdict, so a maintainer can always see why a level was reached.
3. **The output is a kind sentence.** Most security tools end in an alert. This one ends in words a tired person can send.
4. **It also watches the quiet route.** Private pressure leaves no public trace, but the day a new account first publishes a package does.

![Key history of event-stream: a new account published after 779 days without a release](docs/devpost/key-history.gif)

*Key history of the real npm package `event-stream`, which was [taken over in 2018](https://blog.npmjs.org/post/180565383195/details-about-the-event-stream-incident.html). A new account published after 779 days without a release.*

We measured this one too. In 176 popular packages, 225 new accounts began to publish, and Handover marks [39 of those days](model/results/publishers.json) as worth a look.

---

## 4. Execution & Completeness

> *"Working demo, polish, usability, and how much was actually shipped during the hackathon."*

### The working demo

![Check a project: the invented example reaches slow down and check, then the time line, the reasons and three replies](docs/devpost/check.gif)

*Recorded on the live site, shortened. We invented this project and everybody in it.*

### What we shipped

| Feature | Try it | Code |
|---|---|---|
| Check a GitHub project, a mailing list, a mailbox or pasted text | [/check](https://handover.adoranto737.workers.dev/check) | [`src/web/check`](src/web/check), [`src/sources`](src/sources) |
| Report with level, time line, reasons and replies | [/check](https://handover.adoranto737.workers.dev/check) | [`src/web/report`](src/web/report) |
| Share a report by link | In any report | [`src/worker/index.ts`](src/worker/index.ts) |
| The XZ story, month by month | [/replay](https://handover.adoranto737.workers.dev/replay) | [`src/web/replay`](src/web/replay) |
| Key history of an npm package | [/keys](https://handover.adoranto737.workers.dev/keys?package=event-stream) | [`src/engine/keys.ts`](src/engine/keys.ts) |
| Handover plan, a checklist for sharing control slowly | [/plan](https://handover.adoranto737.workers.dev/plan) | [`src/web/plan`](src/web/plan) |
| Terminal command | [Run it](#run-it) | [`cli/handover.ts`](cli/handover.ts) |
| GitHub Action | [Weekly example](examples/weekly.yml) | [`action.yml`](action.yml) |

**Handover plan.** Dated steps, saved in the browser, each with its source:

![Handover plan: type a project and a start date, tick two steps and write a note](docs/readme/plan.gif)

**Terminal and GitHub Action.** The same engine, for people who never open the site:

![The terminal command reads 1,285 messages of benjaminp/six and says quiet](docs/devpost/terminal.jpg)

### The tests pass

![Terminal output: 45 unit tests pass, and 35 browser tests pass](docs/readme/tests.jpg)

*Output of a full run on 27 December 2026, with long test names shortened.*

- **[45 unit tests](tests)** cover the rules, the model, the readers, and the checks on shared reports and drafts.
- **[35 browser tests](e2e)** use the site as a visitor does. Every page is checked with axe for serious accessibility problems and at 360, 768 and 1440 pixels for sideways scrolling.
- **[Every pull request](https://github.com/LSUDOKO/handover/actions/workflows/check.yml)** runs lint, types, unit tests and the build.

### Built during the hackathon

Everything was written for ForgeHacks. The first commit is from 25 December 2026. By 27 December there were [16 merged pull requests](https://github.com/LSUDOKO/handover/pulls?q=is%3Apr+is%3Amerged), 80 commits and about 6,600 lines of TypeScript, without counting the tests.

AI coding tools helped, as the rules allow:

- **Claude Code** planned the work and wrote the engine, the training code and the site.
- **Codex** drew the illustrations and was the independent second annotator.
- **A separate reviewing model** read the results before they were published, and asked for the second, disclosed scoring.

---

## 5. Presentation & Communication

> *"Clarity of the video, README, and written description. Ability to explain the problem, solution, and impact simply."*

![The landing page: people with a megaphone and a gift crowd towards a maintainer who holds a large key](docs/readme/landing.gif)

The landing page tells the story before you read a word: a crowd presses, one person holds the key, and a tortoise sets the pace.

### The answer comes first

A maintainer may open this on a bad day, so the report answers their questions in the order they would ask them.

**1. Should I worry?** One sentence, then the numbers.

![The report says: Slow down and check. Several accounts are pressing, and more than one asks you to share or give up control](docs/devpost/report.jpg)

**2. Who, and when?** Each mark has its own shape and a word, never only a colour.

![Time line: who pressed, and when, with one row for each account](docs/devpost/timeline.jpg)

**3. Why do you say so?** Every reason shows its messages, so the reader can disagree.

![Why we say so: each reason with the messages behind it and an innocent explanation](docs/devpost/signals.jpg)

**4. What do I say now?** Three replies to edit and copy.

![What to say: take time, say no, or offer a first step](docs/readme/replies.jpg)

**5. Can somebody help me?** The page says exactly what is stored before it stores anything.

![Ask a friend to look: what is stored, who can read it, and that it is deleted after 30 days](docs/readme/share.jpg)

### It works on a phone

![Three phone screens: the landing page, the report and the handover plan](docs/readme/phones.jpg)

Motion stops for readers who ask for less of it, and the time line works with the arrow keys. [Browser tests](e2e) check both.

### The results are explained in plain words

![The proof page compares our model with plain keywords in one table](docs/devpost/proof-words.jpg)

The [proof page](https://handover.adoranto737.workers.dev/proof) gives the results to somebody who has never trained a model, including where the keyword search did better.

---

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

Set `GITHUB_TOKEN` to read more of a project. The terminal command ends with code 0 for quiet, 10 for watch and 11 for slow down, and [`action.yml`](action.yml) runs it as a GitHub Action. Run it in a private repository, because a public alert would put pressure on people who may have done nothing wrong.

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

## Sources

- [Russ Cox, Timeline of the xz open source attack](https://research.swtch.com/xz-timeline)
- [The xz-devel mailing list](https://www.mail-archive.com/xz-devel@tukaani.org/)
- [OpenSSF and OpenJS, alert on social engineering takeovers](https://openssf.org/blog/2024/04/15/open-source-security-openssf-and-openjs-foundations-issue-alert-for-social-engineering-takeovers-of-open-source-projects/)
- [CVE-2024-3094, National Vulnerability Database](https://nvd.nist.gov/vuln/detail/cve-2024-3094)
- [npm, details about the event-stream incident](https://blog.npmjs.org/post/180565383195/details-about-the-event-stream-incident.html)
- Tidelift, [2024 maintainer survey](https://assets-eu-01.kc-usercontent.com/ef593040-b591-0198-9506-ed88b30bc023/23071823-ff61-4de9-87ca-e8a67c533c56/survey-one-pager-24-.pdf) and [2024 maintainer impact report](https://assets-eu-01.kc-usercontent.com/ef593040-b591-0198-9506-ed88b30bc023/b035dcb7-78d4-4d84-b6a2-2ca0d8902802/The-2024-Tidelift-maintainer-impact-report.pdf)

[MIT licence](LICENSE).
