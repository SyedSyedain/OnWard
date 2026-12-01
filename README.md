<div align="center">

<img src="server/vscode/icon.png" alt="OnWard logo" width="88" />

# OnWard

### Do the job before you get it.

OnWard turns real bug fixes from open-source projects into tickets that students can solve.<br/>
They work with an AI team, **hidden tests decide the result**, and they leave with proof anyone can check.

**[Try it live](https://on-ward.vercel.app)** · [How it works](#how-it-works) · [What makes it different](#what-makes-it-different) · [Run it yourself](#installation)

Built for **wHACKiest 2026** · Track 4: **UnlockED**

![The OnWard home page: a ticket, the fix and the acceptance checks](docs/images/home.webp)

</div>

## The problem

Graduates are hired for jobs they have never seen. Courses teach syntax. The first week on a real team is
about reading unfamiliar code, understanding a vague ticket, asking the right person the right question and
proving that a fix works. A certificate shows that someone attended. It does not show that they can do this.

**OnWard is that first week, and it ends with evidence.**

## How it works

| | The student | OnWard |
|---|---|---|
| **1. Pick** | Chooses frontend or backend, a difficulty, and a practice project or a real open-source one | Prepares a private copy of the code |
| **2. Understand** | Reads the ticket and questions the manager, by typing or speaking | The **AI manager** explains what is needed, never how to fix it |
| **3. Fix** | Works in the browser or in **VS Code**, with three teammates to ask | **Alex** reads code and errors, **Sarah** thinks about edge cases, **Daniel** gives hints in four steps |
| **4. Prove** | Runs the tests and submits | **Hidden tests** decide. The **AI reviewer** explains the change and rates its quality |
| **5. Show** | Shares a **Verified Work Record** by link or QR code | Each record is signed, so an edited one fails the check |

![The workspace on a real react-redux ticket, with Sarah answering a question about edge cases](docs/images/workspace.webp)

## What makes it different

### 1. Real work, found automatically

There is **no list of repositories in this code**. OnWard searches GitHub, screens what it finds, and takes a fix
that the project's own maintainers merged. It then goes back to the commit before that fix. That is the ticket.

```mermaid
flowchart TD
    A[Search GitHub by role and language] --> B[Screen: licence, activity, tests, safety]
    B --> C[Pick a merged fix that came with tests]
    C --> D{Before the fix:<br/>do its tests fail?}
    D -->|yes| E{After the fix:<br/>do they pass, twice?}
    D -->|no| X[Rejected, with a reason]
    E -->|no| X
    E -->|yes| F[Ready to solve]
    F --> G[AI writes the ticket<br/>without revealing the fix]
```

A ticket reaches a student only after it is **proved solvable**: its tests fail before the real fix and pass after it,
twice in a row. Difficulty is counted from the code, not guessed by AI. A scheduled job looks for new tickets every
few hours, and the page shows how many projects were searched and why others were left out.

![The open-source page, with the numbers behind the last search](docs/images/open-source.webp)

### 2. Tests decide. AI explains.

No model can pass or fail a student. Correctness is worth 60 of 100 points and comes only from tests.

| Part of the score | Points | Where it comes from |
|---|---:|---|
| Correctness | 60 | All or nothing: every test and acceptance check passes |
| Code quality | 25 | The reviewer, on the change that was submitted |
| Independence | 15 | Goes down with each hint. Counted only if the ticket is solved |

An unsolved ticket can never score above 25.

### 3. A team that helps without doing the work

Each AI role sees only what its job needs. The manager never sees code or hints. No role sees the hidden tests.
Teammates guide with questions, and stronger hints are unlocked one at a time and lower the score.

OpenAI answers first, then Gemini. If neither does, prepared answers for that ticket take over, so
**students can keep working when a model is down**.

### 4. Talk to them

Click the microphone, ask your question, and hear the answer. The manager and each teammate have their own voice,
through [ElevenLabs](https://elevenlabs.io). Typing always works too. A recording is sent to be written down and
is not kept by OnWard.

### 5. Your own editor, connected

**Open in VS Code** copies the ticket to the student's computer in one click, with no token to paste. The OnWard
extension comes inside that copy: **every save goes back to the website**. If the same file changed in both places,
it asks before anything is replaced. Importing a folder or a `.zip` works as well.

### 6. Strangers' code runs in a locked room

Code from GitHub and npm is never installed or run in Node.js. It runs in
[QuickJS](https://github.com/quickjs-ng/quickjs) compiled to WebAssembly, in a separate process, with **no files, no
network, no keys**, and limits on memory and time.

### 7. Proof, not a certificate

A work record shows *how* someone worked: checks passed, hints used, questions asked, test runs and time. It is signed
with HMAC-SHA256, so changing one character breaks it.

![A verified work record for a practice ticket, with the sample name Demo Student](docs/images/record.webp)

## What you can solve

| | Practice projects | Open source |
|---|---|---|
| **Where it comes from** | Written for OnWard | Real merged fixes on GitHub |
| **Roles** | Frontend and backend | Frontend and backend |
| **Languages** | JavaScript | JavaScript and TypeScript |
| **Tickets** | 40, across 8 codebases | A pool that refills itself |
| **Best for** | A first ticket | Working in code you did not choose |

The practice codebases are Pulsewave, Nestly, TaskFlow and MediTrack (frontend), and ShopSphere, Ledgerly, Ridewise
and Libris (backend). Guests can start straight away. Signing in with GitHub or Google keeps tickets under **My tasks**.

## Architecture

```mermaid
flowchart LR
    Student([Student]) --> Client[Web app<br/>React, Monaco]
    Student --> VS[VS Code<br/>OnWard extension]
    Client --> API[Express API]
    VS -->|every save| API
    API --> DB[(MongoDB<br/>sessions, code, records)]
    API --> Private[(Hidden tests<br/>never sent out)]
    API --> Node[Practice tickets<br/>separate Node process]
    API --> QJS[Open-source tickets<br/>QuickJS in WebAssembly]
    API --> AI[OpenAI, then Gemini,<br/>then prepared answers]
    API --> Voice[ElevenLabs<br/>speaking and listening]
    Job[Scheduled GitHub job] -->|proved tickets| DB
    Job --> GH[GitHub search]
```

### Tech stack

| Layer | Tools |
|---|---|
| Web app | React 19, Vite, Tailwind CSS 4, Monaco Editor, React Router |
| API | Node.js 24, Express 5, Zod 4 |
| Data | MongoDB, or JSON files when none is set |
| AI and voice | OpenAI, Google Gemini, ElevenLabs. All optional, all called from the server only |
| Running code | esbuild, QuickJS in WebAssembly, `node:test` |
| Editor | VS Code extension in plain JavaScript |
| Hosting | Vercel (web app), Render (API), GitHub Actions (ticket search) |

## Installation

You need [Node.js 24](https://nodejs.org) or newer. No keys or database are required.

```bash
git clone https://github.com/SyedSyedain/OnWard.git
cd OnWard
npm run setup
cp server/.env.example server/.env
npm run dev
```

Open <http://localhost:5173>. The API runs on port 5050.

### Environment variables

Everything below is optional. Each one is set in `server/.env`, which Git ignores.

| To turn on | Set |
|---|---|
| Live AI replies | `OPENAI_API_KEY` and/or `GEMINI_API_KEY` |
| Speaking and listening | `ELEVENLABS_API_KEY`, allowing text to speech and speech to text |
| Work kept in a database | `MONGODB_URI` (check it with `npm run check:db --prefix server`) |
| Finding open-source tickets | `GITHUB_DISCOVERY_TOKEN`, then `npm run pool --prefix server` |
| Sign-in | `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`, or the same for Google |

### Running tests

```bash
npm test        # the server's tests and every practice project's tests
npm run build   # the web app, for production
```

## Deployment

<details>
<summary><b>Show the steps</b></summary>

**API on [Render](https://render.com).** New → Blueprint → this repository. Render reads [`render.yaml`](render.yaml).
Set `CLIENT_ORIGIN` to the web app's address, `MONGODB_URI`, and any keys from the table above. Render's disk is
temporary, so without `MONGODB_URI` sessions and records are lost on a restart. `RECORD_SECRET` is generated for you.

**Web app on [Vercel](https://vercel.com).** Add New → Project → this repository, with `client` as the root directory.
Put your API's address in [`client/vercel.json`](client/vercel.json): in the `/api` rewrite and in `connect-src`.

**Ticket search on GitHub Actions.** Add the repository secret `MONGODB_URI`.
[`refill-pool.yml`](.github/workflows/refill-pool.yml) then runs on a schedule, because checking a project can need more
memory than a free server has.

</details>

## Project structure

<details>
<summary><b>Show the folders</b></summary>

```
client/src/
  features/            one folder per page: landing, opensource, briefing, codespace, review, record, tasks, profile
  api/                 every network call
  components/          shared interface parts
server/
  src/services/
    discovery/         searching, screening and classifying GitHub projects
    opensource/        proving a fix and turning it into a ticket
    sandbox/           the isolated engine and the test tools inside it
    ai/                manager, teammates, reviewer and their prepared answers
    voice.service.js   speaking and listening
  src/prompts/         every prompt, as Markdown
  private/             practice hints, hidden tests and answers, never sent to students
  vscode/              the VS Code extension
  tests/               unit and API tests
simulations/           the 8 practice codebases
docs/                  architecture, AI roles, API, security
```

</details>

## What it does not do yet

- **Isolation is not perfect.** In open-source tickets, a student's code shares an engine with the tests, so a determined
  student could tamper with a result. The reviewer still sees the change. Practice tickets run in a separate process, not
  a container.
- **Real fixes are public.** A student could find the original on GitHub.
- **Outside help is invisible.** The independence score counts only help asked for on OnWard.
- **The hidden tests and answers of practice tickets are in this repository**, so that judges can run it. A production
  version would keep them apart.
- **The free server is small.** The first visit after a quiet spell can be slow, and so can tests of larger projects.

<!-- whack:begin pages 82e01762 -->
## Screens

| Screen | Source |
|---|---|
| Briefing | [client/src/features/briefing/BriefingPage.jsx](client/src/features/briefing/BriefingPage.jsx) |
| Codespace | [client/src/features/codespace/CodespacePage.jsx](client/src/features/codespace/CodespacePage.jsx) |
| Landing | [client/src/features/landing/LandingPage.jsx](client/src/features/landing/LandingPage.jsx) |
| Open source | [client/src/features/opensource/OpenSourcePage.jsx](client/src/features/opensource/OpenSourcePage.jsx) |
| Profile | [client/src/features/profile/ProfilePage.jsx](client/src/features/profile/ProfilePage.jsx) |
| Record | [client/src/features/record/RecordPage.jsx](client/src/features/record/RecordPage.jsx) |
| Review | [client/src/features/review/ReviewPage.jsx](client/src/features/review/ReviewPage.jsx) |
| Tasks | [client/src/features/tasks/TasksPage.jsx](client/src/features/tasks/TasksPage.jsx) |
<!-- whack:end pages -->

## Documentation

[Architecture](docs/architecture.md) · [AI roles](docs/ai-roles.md) · [API](docs/api.md) · [Security](docs/security.md)

## License

Open-source tickets belong to their projects. OnWard uses only projects with an MIT, Apache-2.0, ISC or BSD licence,
names and links the project on every ticket, and sends nothing back to it.

OnWard itself is under the [MIT licence](LICENSE).
