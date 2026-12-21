---
title: "Eleven software factory runs: 178 PRs for $4,655"
description: Over about four weeks, I let agents build software for me from start to finish. This post covers what those eleven runs built, how effective it is, what it costs and what I learned.
date: 2026-12-19
areas: [coding]
shareArt:
  kind: stats
  stats:
    - { value: "192 hours", label: of loop time }
    - { value: "178 PRs", label: merged in 4 weeks }
    - { value: "47 PRs", label: merged in 24 hours }
---

> [!NOTE] Read with its companion post
> This post is about what eleven software factory runs built and what they cost. What my agent loop is made of, piece by piece, is in [](/posts/software-factory-primitives).

Agentic development is ending 2026 right where it started: everyone is once again obsessed with [spec-driven development](/posts/multi-agent-spec-review) and autonomous loops.

At the beginning of 2026, software factories were grabbing tons of attention but largely generated slop. Now, models have gotten so much better and our understanding of using them and supporting them with the right tools has improved significantly. This has made running software factories a realistic possibility rather than a fun experiment.

Over about four weeks, I let agents build software for me from start to finish. The first time was two chat messages and a 39-hour session on [Cut, my app for rating films and TV](https://cut.watch). Then I wrote an agent loop ([kstack agent-loop](https://github.com/ky1ejs/kstack/tree/main/plugins/agent-loop)). One agent turns a goal into tasks, author agents write the code, and a [cold reviewer](https://github.com/ky1ejs/kstack/tree/main/plugins/cold-review) that never sees the author's reasoning tries to break each pull request. A script merges only what passes review and CI. I ran the loop ten more times, on a Mac app, an iOS mail client and my home server's CI. This post covers what those eleven runs built, how effective it is, what it costs and what I learned.

## **By the numbers**, across all eleven runs
- **4 weeks**, **11 runs**, loops ran for a total of **192 hours (8 days)**.
- **178** pull requests merged across four repos, about one every 65 minutes.
- **45 minutes**: the median from a pull request opening to it merging in runs 0 to 9, and **113 minutes** in run 10. The fastest took 4 minutes and the slowest 41 hours.
- **47** pull requests merged in one 24-hour stretch on December 13 and 14, most of it with three loops on Pillar at once, and **8** in a single hour at peak.
- **About 153,000** lines added: **72,000** of app code and **68,000** of tests, about 800 lines per hour of loop time.
- **9.4 hours** from an empty repo to a signed, notarized Mac app that updates itself.
- **About 195** tasks done, from App Store fixes to a whole iOS mail app's foundation.
- **More than 930** subagents started, and **241** cold reviews in runs 1 to 8 alone.
- **3.4 billion** tokens read from the prompt cache in runs 1 to 8.
- **60** questions put to me as decisions.
- **About $4,655 spent in total**: $26 a pull request, or about 3 cents a line.

In [PR Bar](https://github.com/ky1ejs/pr-bar) and [Pillar](https://github.com/ky1ejs/pillar), the loop wrote more test code than app code. Line counts leave out generated code and lockfiles, and only count the pull requests each run merged. Loop time adds up each run's length between November 22 and December 20, so the hours when runs 6, 7 and 8 overlapped count three times.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 216" width="100%" role="img" aria-label="Two charts. Pull requests merged each day a run was going, in UTC: November 22, 19; November 23, 27; December 10, 22; December 12, 21; December 13, 21; December 14, 30, the busiest, with three loops on Pillar; December 17, 14; December 20, 24. Time from opening a pull request to merging it: under 15 minutes, 17; 15 to 30 minutes, 33; 30 to 60 minutes, 42; 1 to 2 hours, 32; 2 to 4 hours, 18; 4 to 8 hours, 20; over 8 hours, 16. The median is 45 minutes for runs 0 to 9 and 113 minutes for run 10." style="max-width:680px;font-size:13px;font-family:inherit">
<text x="20" y="20" font-weight="600" fill="currentColor">Pull requests merged each day</text>
<text x="20" y="37" font-size="11" fill="currentColor" fill-opacity="0.55">only the days a run was going, in UTC</text>
<path d="M20 170 H320" stroke="currentColor" stroke-opacity="0.25" stroke-width="1"/>
<rect x="26.8" y="100.3" width="24.0" height="69.7" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="38.8" y="95.3" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">19</text>
<text x="38.8" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">Nov 22</text>
<rect x="64.2" y="71.0" width="24.0" height="99.0" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="76.2" y="66.0" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">27</text>
<text x="76.2" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">Nov 23</text>
<rect x="101.8" y="89.3" width="24.0" height="80.7" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="113.8" y="84.3" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">22</text>
<text x="113.8" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">Dec 10</text>
<rect x="139.2" y="93.0" width="24.0" height="77.0" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="151.2" y="88.0" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">21</text>
<text x="151.2" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">Dec 12</text>
<rect x="176.8" y="93.0" width="24.0" height="77.0" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="188.8" y="88.0" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">21</text>
<text x="188.8" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">Dec 13</text>
<rect x="214.2" y="60.0" width="24.0" height="110.0" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="226.2" y="55.0" font-size="11" text-anchor="middle" fill="var(--ks-accent)" fill-opacity="1">30</text>
<text x="226.2" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">Dec 14</text>
<rect x="251.8" y="118.7" width="24.0" height="51.3" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="263.8" y="113.7" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">14</text>
<text x="263.8" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">Dec 17</text>
<rect x="289.2" y="82.0" width="24.0" height="88.0" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="301.2" y="77.0" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">24</text>
<text x="301.2" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">Dec 20</text>
<text x="20" y="206" font-size="11" fill="currentColor" fill-opacity="0.55">busiest: Dec 14, with three loops on Pillar</text>
<text x="360" y="20" font-weight="600" fill="currentColor">Time from opening to merge</text>
<text x="360" y="37" font-size="11" fill="currentColor" fill-opacity="0.55">number of pull requests</text>
<path d="M360 170 H660" stroke="currentColor" stroke-opacity="0.25" stroke-width="1"/>
<rect x="367.7" y="125.5" width="27.4" height="44.5" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="381.4" y="120.5" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">17</text>
<text x="381.4" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">&lt;15m</text>
<rect x="410.6" y="83.6" width="27.4" height="86.4" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="424.3" y="78.6" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">33</text>
<text x="424.3" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">&lt;30m</text>
<rect x="453.4" y="60.0" width="27.4" height="110.0" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="467.1" y="55.0" font-size="11" text-anchor="middle" fill="var(--ks-accent)" fill-opacity="1">42</text>
<text x="467.1" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">&lt;1h</text>
<rect x="496.3" y="86.2" width="27.4" height="83.8" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="510.0" y="81.2" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">32</text>
<text x="510.0" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">&lt;2h</text>
<rect x="539.1" y="122.9" width="27.4" height="47.1" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="552.9" y="117.9" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">18</text>
<text x="552.9" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">&lt;4h</text>
<rect x="582.0" y="117.6" width="27.4" height="52.4" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="595.7" y="112.6" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">20</text>
<text x="595.7" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">&lt;8h</text>
<rect x="624.9" y="128.1" width="27.4" height="41.9" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="638.6" y="123.1" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.7">16</text>
<text x="638.6" y="185" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.6">8h+</text>
<text x="360" y="206" font-size="11" fill="currentColor" fill-opacity="0.55">median 45 minutes in runs 0 to 9, 113 in run 10</text></svg>

## What the runs built

- **Make my social movie rating app App Store ready** ([Cut](https://cut.watch), run 0). Report and block for users and content, which the App Store requires. Rate limits and GraphQL query limits, Sign in with Apple [token revocation](https://developer.apple.com/documentation/signinwithapplerestapi/revoke-tokens), [privacy manifests](https://developer.apple.com/documentation/bundleresources/privacy-manifest-files), and [Sentry](https://sentry.io/product/error-monitoring/) error tracking with alerts. A post-deploy smoke test, an App Store release lane, and force updates in every app state. The Apple TV app was brought up to release standard, and the iOS app gained [Dynamic Type](https://developer.apple.com/design/human-interface-guidelines/typography).
- **PR Bar, a macOS PR viewing utility** ([pr-bar](https://github.com/ky1ejs/pr-bar), run 1). A menu bar list of your pull requests, and notifications for review requests and failed checks. Launch at login, signed and [notarized](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution) releases, in-app updates with [Sparkle](https://sparkle-project.org) and a disk image installer.
- **Foundations of a new iOS Gmail client** ([Pillar](https://github.com/ky1ejs/pillar), runs 2 to 6). A Go service on my home server and an iOS app. Sign in with Google, a Gmail sync engine with a local database, and the inbox and thread views. Notification rules for sign-in codes, bookings and bulk mail, pushed from the home server, plus snooze. In-app bug reports with screenshots that land as tasks in Orca, and [TestFlight](https://developer.apple.com/testflight/) builds.
- **Refactoring an iOS app and backend contract** ([Pillar](https://github.com/ky1ejs/pillar), runs 7 and 8). One [OpenAPI](https://github.com/OAI/OpenAPI-Specification) document that generates both the Go server and the Swift client. CI that tests only what a change touches, and dead code checks for Go ([deadcode](https://go.dev/blog/deadcode)) and iOS ([Periphery](https://github.com/agoodkind/periphery)). Faster UI tests: the inbox tests went from 251 seconds to under 45.
- **Updating my macOS CI to be multi-project rather than single-project** ([homelab](https://github.com/ky1ejs/homelab), run 9). [A design record](https://github.com/ky1ejs/homelab/blob/main/mac/ci/DESIGN.md), a config of which repos share the Mac Studio, a runner per repo or organisation, and the scheduler's core. All of it is tested against stand-ins, not yet on the real machine.
- **Reading and writing mail in Pillar** ([Pillar](https://github.com/ky1ejs/pillar), run 10). HTML mail shown in a web view with scripts off, loading remote images over https while blocking tracking pixels. Inline images and attachments are cached, and attachments open in Quick Look. Compose, reply and forward, with attachments and a From picker of Gmail send-as addresses, sending through Gmail. Full-text search over stored mail that works offline, with an All Mail switch that also searches Gmail.

<figure class="ks-screens">

![Cut's Discover tab, with popular films and suggested people to follow](../../assets/posts/images/agent-loop/cut-1.png) ![A film page in Cut, with its Cut, Rotten Tomatoes and Letterboxd ratings, and buttons to add it to a watchlist or a list, rate it or share it](../../assets/posts/images/agent-loop/cut-2.png)

<figcaption>Cut on iPhone, with demo data.</figcaption>
</figure>

<figure class="ks-screens narrow">

![PR Bar's menu bar list: three pull requests waiting on a review and three of my own, each with its checks, review state and age](../../assets/posts/images/agent-loop/pr-bar-popover.png)

<figcaption>PR Bar, with the made-up repos from its README.</figcaption>
</figure>

<figure class="ks-screens">

![Pillar's inbox, with four conversations and unread dots](../../assets/posts/images/agent-loop/pillar-inbox.png) ![A thread in Pillar: a message about lunch on Friday and one reply](../../assets/posts/images/agent-loop/pillar-thread.png)

<figcaption>Pillar on iPhone, running against its fake mail server.</figcaption>
</figure>

## How well did the loop do?

- **Nothing has been reverted.** None of the 178 pull requests has been reverted in any of the four repos.
- **High test coverage and strong assertions.** The runs added 68,000 lines of tests to 72,000 of app code, and more tests than code in PR Bar and Pillar. PR Bar ships with 289 tests, and none of its 84 CI runs failed.
- **Reviews caught the remaining issues the tests couldn't.** On PR Bar they found six blocking defects, and all six were real. On Cut they found that a hostile link could lock a user out of sign-in.
- **The apps all ran first time.** I use PR Bar from its signed releases. Cut's last build went to TestFlight and its web app deployed with a smoke test. I tested Pillar on my phone through TestFlight.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 306" width="100%" role="img" aria-label="Lines added by the runs, app code against tests, and the loop hours each project took. Cut: 35,554 of app code and 27,219 of tests in 39.5 loop hours. Pillar: 27,117 and 33,104 in 128 loop hours, including three runs at once. PR Bar: 4,801 and 5,084 in 9.4 hours. Homelab: 4,921 and 2,671 in 14.9 hours." style="max-width:680px;font-size:13px;font-family:inherit">
<text x="20" y="20" font-size="12" fill="currentColor" fill-opacity="0.55">Lines added by the runs' merged pull requests, and the loop hours it took</text>
<text x="20" y="58" font-weight="600" fill="currentColor">Cut</text>
<text x="20" y="74" font-size="11" fill="currentColor" fill-opacity="0.6">39.5 loop hours</text>
<rect x="150" y="48" width="424.7" height="11" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="580.7" y="58" font-size="11" fill="currentColor" fill-opacity="0.7">35,554</text>
<rect x="150" y="63" width="325.1" height="11" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="481.1" y="73" font-size="11" fill="var(--ks-accent)">27,219</text>
<text x="20" y="114" font-weight="600" fill="currentColor">Pillar</text>
<text x="20" y="130" font-size="11" fill="currentColor" fill-opacity="0.6">128 loop hours</text>
<rect x="150" y="104" width="323.9" height="11" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="479.9" y="114" font-size="11" fill="currentColor" fill-opacity="0.7">27,117</text>
<rect x="150" y="119" width="395.4" height="11" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="551.4" y="129" font-size="11" fill="var(--ks-accent)">33,104</text>
<text x="20" y="170" font-weight="600" fill="currentColor">PR Bar</text>
<text x="20" y="186" font-size="11" fill="currentColor" fill-opacity="0.6">9.4 loop hours</text>
<rect x="150" y="160" width="57.3" height="11" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="213.3" y="170" font-size="11" fill="currentColor" fill-opacity="0.7">4,801</text>
<rect x="150" y="175" width="60.7" height="11" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="216.7" y="185" font-size="11" fill="var(--ks-accent)">5,084</text>
<text x="20" y="226" font-weight="600" fill="currentColor">Homelab</text>
<text x="20" y="242" font-size="11" fill="currentColor" fill-opacity="0.6">14.9 loop hours</text>
<rect x="150" y="216" width="58.8" height="11" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="214.8" y="226" font-size="11" fill="currentColor" fill-opacity="0.7">4,921</text>
<rect x="150" y="231" width="31.9" height="11" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="187.9" y="241" font-size="11" fill="var(--ks-accent)">2,671</text>
<rect x="20" y="270" width="18" height="8" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="44" y="278" font-size="11" fill="currentColor" fill-opacity="0.6">app code</text>
<rect x="120" y="270" width="18" height="8" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="144" y="278" font-size="11" fill="currentColor" fill-opacity="0.6">tests</text>
<text x="660" y="278" font-size="11" text-anchor="end" fill="currentColor" fill-opacity="0.45">leaves out docs, config, generated code and lockfiles</text>
<text x="660" y="294" font-size="11" text-anchor="end" fill="currentColor" fill-opacity="0.45">Pillar's 128 loop hours include three runs at once on Dec 13 and 14</text></svg>

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 236" width="100%" role="img" aria-label="Lines of app code and tests added per loop hour, by project. Cut, an existing codebase of about 105,000 lines and 2,000 commits with a backend, web app and TestFlight already running: about 1,590 an hour. PR Bar, greenfield from an empty repo: about 1,050. Homelab, an existing codebase of about 68,000 lines and 533 commits, with the Mac Studio and NAS it runs: about 510. Pillar, greenfield from a founding doc and two scripts, deployed to an existing home server: about 470, with hours that include three restarts and three runs at once." style="max-width:680px;font-size:13px;font-family:inherit">
<text x="20" y="20" font-size="12" fill="currentColor" fill-opacity="0.55">Lines of app code and tests added per loop hour</text>
<text x="20" y="48" font-weight="600" fill="currentColor">Cut</text>
<rect x="110" y="38" width="200.0" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="316.0" y="48" font-size="11.5" font-weight="600" fill="currentColor">1,590</text>
<text x="360" y="44" font-size="11" fill="currentColor" fill-opacity="0.6">existing codebase: about 105k lines and 2,000 commits,</text>
<text x="360" y="58" font-size="11" fill="currentColor" fill-opacity="0.6">a backend, web app and TestFlight already running</text>
<text x="20" y="88" font-weight="600" fill="currentColor">PR Bar</text>
<rect x="110" y="78" width="132.1" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="248.1" y="88" font-size="11.5" font-weight="600" fill="var(--ks-accent)">1,050</text>
<text x="360" y="84" font-size="11" fill="currentColor" fill-opacity="0.6">greenfield: an empty repo</text>
<text x="360" y="98" font-size="11" fill="currentColor" fill-opacity="0.6">and a one-paragraph brief</text>
<text x="20" y="128" font-weight="600" fill="currentColor">Homelab</text>
<rect x="110" y="118" width="64.2" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="180.2" y="128" font-size="11.5" font-weight="600" fill="currentColor">510</text>
<text x="360" y="124" font-size="11" fill="currentColor" fill-opacity="0.6">existing codebase: about 68k lines and 533 commits,</text>
<text x="360" y="138" font-size="11" fill="currentColor" fill-opacity="0.6">and the Mac Studio and NAS it runs</text>
<text x="20" y="168" font-weight="600" fill="currentColor">Pillar</text>
<rect x="110" y="158" width="59.1" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="175.1" y="168" font-size="11.5" font-weight="600" fill="var(--ks-accent)">470</text>
<text x="360" y="164" font-size="11" fill="currentColor" fill-opacity="0.6">greenfield: a founding doc and two scripts,</text>
<text x="360" y="178" font-size="11" fill="currentColor" fill-opacity="0.6">deployed to my existing home server</text>
<rect x="20" y="200" width="18" height="8" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="44" y="208" font-size="11" fill="currentColor" fill-opacity="0.6">greenfield</text>
<rect x="120" y="200" width="18" height="8" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="144" y="208" font-size="11" fill="currentColor" fill-opacity="0.6">existing codebase</text>
<text x="660" y="208" font-size="11" text-anchor="end" fill="currentColor" fill-opacity="0.45">sizes are app code and tests when each run started</text>
<text x="660" y="224" font-size="11" text-anchor="end" fill="currentColor" fill-opacity="0.45">Pillar's hours include three restarts and three runs at once</text></svg>

## What I learned

1. **Decisions are what keep the loop going.** A question only I can answer becomes a decision of its own: the question, the options, the loop's recommendation and what each answer sets off. The loop raised 60 of them and kept working on other tasks while it waited for me. Some questions really are only mine: the homelab run's were about who to trust with a machine in my home, and stopping for them was right.
2. **Fully autonomous loops are feasible today.** Models and the tooling around them have come far enough for a loop to carry a goal to reviewed, merged pull requests for hours at a time. PR Bar went from an empty repo to a signed Mac app in a day, and none of the 178 pull requests has been reverted.
3. **With some cost work, running 5+ loops per week is affordable on a [Claude Ultra plan](https://claude.com/pricing).** By my estimate, the cost fixes I've made in the process of testing these loops would have cut runs 1 to 8 by about 40%.
4. **Agent code review is expensive, but when done properly it's worth it.** Reviews were about 17% of the bill for runs 1 to 8, and they found the defects that mattered.
5. **Without careful implementation, waiting costs more than thinking.** The biggest single waste was agents sitting with a full context while CI ran, paying to reload it every time they checked.
6. **Scan for actions the loop/agents can't do early at loop initialization.** Certificates, keys and release secrets found one at a time stalled PR Bar and kept Pillar's main red for over three hours.
7. **Four weeks can't show whether the code stays easy to change.** [Dex Horthy's](https://www.heavybit.com/library/podcasts/high-leverage/ep-12-the-limits-of-lights-out-coding-with-dexter-horthy) "dark factory", one with no human input at all, worked for a few months before its codebase got too complex to fix, as he told [The Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/what-is-a-software-factory). So far none of the 178 pull requests has been reverted, the loop puts every change through a cold review, and on PR Bar and Pillar the loop wrote more test code than app code. The real test is whether Pillar is still easy to change in six months, and I don't have that evidence yet.

## Going from a 2 sentence loop to a multi-file software factory

Before I wrote my agent loop, I sent [Fable](https://platform.claude.com/docs/en/models/overview) two short messages and let it take [Cut](https://cut.watch), my app for rating films and TV, through an App Store readiness audit. It ran for 39 hours in late November, filed 44 tasks and merged 46 pull requests.

Then, over eleven days in December, I ran the loop itself ten times on three more projects of mine. The first run built PR Bar, a Mac menu bar app, in a day. The next seven built most of Pillar, an iOS mail client with a Go service on my home server. The ninth turned [my Mac Studio's CI](https://github.com/ky1ejs/homelab/tree/main/mac/ci) into a runner any of my repos can share. The tenth went back to Pillar and added reading and writing mail. Around the runs, about 40 agent threads changed the loop itself, in kstack, the repo it lives in.

The rest of the post starts with all eleven runs added up. The runs are hard to compare: run 0 had no loop at all, and after it I changed the loop, my task app [Orca](https://github.com/ky1ejs/orca) and [my own engineering rules](https://github.com/ky1ejs/kstack/tree/main/plugins/engineering) all the way through, often between one run and the next. Near the end there is a section on what the loop costs and what I changed to bring it down.

## All eleven runs at a glance

|                                 | [Cut](https://cut.watch) | [PR Bar](https://github.com/ky1ejs/pr-bar) | [Pillar](https://github.com/ky1ejs/pillar) | [Homelab](https://github.com/ky1ejs/homelab) | Total |
| ------------------------------- | -----: | -----: | --------------: | ------: | -------------: |
| Runs                            |      1 |      1 |               8 |       1 |             11 |
| Goals                           |      1 |      1 |               4 |       1 |              7 |
| Loop hours                      |   39.5 |    9.4 |             128 |    14.9 |            192 |
| Pull requests merged            |     46 |     22 |              96 |      14 |            178 |
| Decisions the loop asked me for |      – |      – |              51 |       9 |             60 |
| Cost at API list prices         | $1,528 |   $202 |          $2,558 |    $365 |   about $4,655 |
| Cost per merged pull request    |    $33 |     $9 |             $27 |     $26 |      about $26 |
| Loop versions used              |   none |    0.1 | 0.11 to 0.15.69 | 0.15.28 | 0.1 to 0.15.69 |

Without Cut, the ten loop runs come to about $3,125 for 132 pull requests, about $24 each. For runs 1 to 8 I also have a detailed cost breakdown: 105 pull requests reviewed, 241 cold reviews and delta checks, and 575 subagents, for about $2,035. Runs 0, 9 and 10 are not in that breakdown. Run 0 started 189 subagents of its own, and run 10 started 168.

| Run | Goal                                          | Hours | Loop    | Merged |   Cost | How it ended                                    |
| --- | --------------------------------------------- | ----: | ------- | -----: | -----: | ----------------------------------------------- |
| 0   | Cut, ready for the App Store (no loop yet)    |  39.5 | none    |     46 | $1,528 | Done, apart from steps only I can take          |
| 1   | PR Bar, from an empty repo                    |   9.4 | 0.1     |     22 |   $202 | Done                                            |
| 2   | Pillar foundation                             |  24.1 | 0.11    |     21 |   $625 | Stopped with reviews in flight                  |
| 3   | Pillar foundation                             |   9.0 | 0.13    |      0 |   $172 | The merge gate refused every merge              |
| 4   | Pillar foundation                             |   0.5 | 0.15    |      0 |    $15 | Stopped for two setup steps of mine             |
| 5   | Pillar foundation                             |   7.0 | 0.15    |      3 |    $98 | Handed over with main red on TestFlight signing |
| 6   | Pillar foundation                             |  18.6 | 0.15.22 |     25 |   $361 | Goal done                                       |
| 7   | iOS tests under 4 minutes                     |  25.5 | 0.15.18 |     13 |   $375 | Open, waiting on a runner I have to set up      |
| 8   | One OpenAPI document for the API              |  19.7 | 0.15.22 |      9 |   $187 | Open, waiting on two decisions of mine          |
| 9   | Homelab: a shared CI runner on the Mac Studio |  14.9 | 0.15.28 |     14 |   $365 | Stopped when my weekly usage limit ran out      |
| 10  | Pillar: reading and writing mail              |  24.0 | 0.15.69 |     24 |   $725 | Stopped to stay in my usage limit, 24 of 27 tasks done |

Costs are each session's own total, so run 1 includes writing its report afterwards. The run itself was $194. One Pillar foundation pull request merged between sessions, so runs 1 to 10 add up to 131. For run 0 I count the pull requests for its own tasks: 46 of the 66 that merged in Cut while it ran. Eight of the others, for a private accounts feature, appear to come from another session working at the same time. Runs 6, 7 and 8 overlapped: for most of Dec 13 and 14, three loops worked on Pillar at once. Run 10's cost is Claude Code's own running total for its session, at list prices and with its subagents, not every request priced one by one as for the other runs. For its first four hours a second loop worked on Pillar's Mac Studio CI, which I haven't counted. Its loop version is my best reading: the session doesn't record it.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 320" width="100%" role="img" aria-label="Timeline of the eleven runs. Cut ran for 39 hours on November 22 and 23 and merged steadily. PR Bar ran for about nine and a half hours on December 10. Pillar ran from December 12 to 14: the foundation over runs 2 to 6, then runs 6, 7 and 8 overlapping on December 13 and 14, when merges were densest. The homelab ran for 15 hours on December 17. Run 10 ran on Pillar for 24 hours on December 19 and 20, and merged through the 20th." style="max-width:680px;font-size:13px;font-family:inherit">
<text x="112.0" y="24" font-size="11" fill="currentColor" fill-opacity="0.6">Nov 22 to 23</text>
<path d="M112.0 30 V292" stroke="currentColor" stroke-opacity="0.15" stroke-width="1"/>
<path d="M180.6 30 V292" stroke="currentColor" stroke-opacity="0.08" stroke-width="1"/>
<path d="M249.3 30 V292" stroke="currentColor" stroke-opacity="0.08" stroke-width="1"/>
<text x="262.9" y="24" font-size="11" fill="currentColor" fill-opacity="0.6">Dec 10</text>
<path d="M262.9 30 V292" stroke="currentColor" stroke-opacity="0.15" stroke-width="1"/>
<text x="310.8" y="24" font-size="11" fill="currentColor" fill-opacity="0.6">Dec 12 to 14</text>
<path d="M310.8 30 V292" stroke="currentColor" stroke-opacity="0.15" stroke-width="1"/>
<path d="M379.4 30 V292" stroke="currentColor" stroke-opacity="0.08" stroke-width="1"/>
<path d="M448.1 30 V292" stroke="currentColor" stroke-opacity="0.08" stroke-width="1"/>
<path d="M516.7 30 V292" stroke="currentColor" stroke-opacity="0.08" stroke-width="1"/>
<text x="530.3" y="24" font-size="11" fill="currentColor" fill-opacity="0.6">Dec 17</text>
<path d="M530.3 30 V292" stroke="currentColor" stroke-opacity="0.15" stroke-width="1"/>
<path d="M581.8 30 V292" stroke="currentColor" stroke-opacity="0.08" stroke-width="1"/>
<text x="595.4" y="24" font-size="11" fill="currentColor" fill-opacity="0.6">Dec 19 to 20</text>
<path d="M595.4 30 V292" stroke="currentColor" stroke-opacity="0.15" stroke-width="1"/>
<text x="20" y="54" font-weight="600" fill="currentColor">Cut</text>
<text x="20" y="110" font-weight="600" fill="currentColor">PR Bar</text>
<text x="20" y="166" font-weight="600" fill="currentColor">Pillar</text>
<text x="20" y="260" font-weight="600" fill="currentColor">Homelab</text>
<rect x="124.1" y="44" width="112.9" height="12" rx="3" fill="currentColor" fill-opacity="0.35"/>
<text x="240.4" y="54" font-size="10.5" fill="currentColor" fill-opacity="0.6" text-anchor="start">run 0</text>
<rect x="267.4" y="100" width="26.9" height="12" rx="3" fill="currentColor" fill-opacity="0.35"/>
<text x="297.7" y="110" font-size="10.5" fill="currentColor" fill-opacity="0.6" text-anchor="start">run 1</text>
<rect x="313.0" y="156" width="68.9" height="12" rx="3" fill="currentColor" fill-opacity="0.35"/>
<text x="313.0" y="148" font-size="10.5" fill="currentColor" fill-opacity="0.6">runs 2 to 5, then 6: the foundation</text>
<rect x="382.7" y="156" width="25.8" height="12" rx="3" fill="currentColor" fill-opacity="0.35"/>
<rect x="408.3" y="156" width="1.7" height="12" rx="3" fill="currentColor" fill-opacity="0.35"/>
<rect x="409.6" y="156" width="20.1" height="12" rx="3" fill="currentColor" fill-opacity="0.35"/>
<rect x="438.0" y="156" width="53.1" height="12" rx="3" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="494.6" y="166" font-size="10.5" fill="currentColor" fill-opacity="0.6">run 6</text>
<rect x="431.8" y="176" width="72.8" height="12" rx="3" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="508.0" y="186" font-size="10.5" fill="currentColor" fill-opacity="0.6" text-anchor="start">run 7</text>
<rect x="438.3" y="196" width="56.3" height="12" rx="3" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="498.0" y="206" font-size="10.5" fill="currentColor" fill-opacity="0.6" text-anchor="start">run 8</text>
<rect x="537.1" y="250" width="42.6" height="12" rx="3" fill="currentColor" fill-opacity="0.35"/>
<text x="533.7" y="260" font-size="10.5" fill="currentColor" fill-opacity="0.6" text-anchor="end">run 9</text>
<path d="M126.3 74v8 M128.1 74v8 M129.2 74v8 M130.6 74v8 M132.8 74v8 M135.1 74v8 M140.9 74v8 M143.0 74v8 M145.6 74v8 M148.5 74v8 M149.9 74v8 M152.2 74v8 M154.7 74v8 M160.9 74v8 M163.7 74v8 M170.7 74v8 M174.4 74v8 M177.2 74v8 M179.9 74v8 M183.1 74v8 M185.3 74v8 M187.1 74v8 M187.4 74v8 M189.0 74v8 M189.9 74v8 M192.2 74v8 M192.4 74v8 M193.8 74v8 M196.0 74v8 M196.9 74v8 M199.1 74v8 M200.7 74v8 M201.4 74v8 M205.0 74v8 M207.5 74v8 M207.9 74v8 M210.4 74v8 M210.8 74v8 M214.7 74v8 M216.3 74v8 M218.4 74v8 M222.0 74v8 M224.7 74v8 M226.2 74v8 M227.5 74v8 M236.3 74v8" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.8"/>
<path d="M268.3 130v8 M268.8 130v8 M269.1 130v8 M269.4 130v8 M270.4 130v8 M270.6 130v8 M271.1 130v8 M272.2 130v8 M273.9 130v8 M274.3 130v8 M274.4 130v8 M275.5 130v8 M278.3 130v8 M279.1 130v8 M280.0 130v8 M281.8 130v8 M282.2 130v8 M283.1 130v8 M284.3 130v8 M285.8 130v8 M288.2 130v8 M288.9 130v8" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.8"/>
<path d="M314.4 234v8 M314.6 234v8 M315.8 234v8 M316.3 234v8 M317.0 234v8 M317.6 234v8 M319.4 234v8 M320.2 234v8 M322.3 234v8 M326.6 234v8 M333.3 234v8 M336.1 234v8 M337.5 234v8 M338.2 234v8 M362.2 234v8 M364.3 234v8 M365.1 234v8 M366.8 234v8 M368.3 234v8 M371.4 234v8 M373.7 234v8 M409.9 234v8 M411.4 234v8 M427.5 234v8 M432.0 234v8 M433.6 234v8 M435.7 234v8 M436.3 234v8 M438.3 234v8 M438.6 234v8 M441.3 234v8 M441.4 234v8 M441.4 234v8 M441.4 234v8 M441.7 234v8 M441.9 234v8 M444.1 234v8 M444.1 234v8 M444.4 234v8 M444.8 234v8 M445.3 234v8 M446.7 234v8 M448.6 234v8 M449.7 234v8 M450.2 234v8 M450.5 234v8 M450.6 234v8 M451.1 234v8 M460.0 234v8 M461.2 234v8 M461.2 234v8 M462.4 234v8 M463.3 234v8 M463.5 234v8 M463.8 234v8 M464.9 234v8 M466.4 234v8 M466.5 234v8 M467.0 234v8 M467.9 234v8 M468.2 234v8 M469.3 234v8 M481.2 234v8 M481.3 234v8 M481.3 234v8 M481.4 234v8 M481.4 234v8 M484.9 234v8 M492.1 234v8 M494.6 234v8 M497.0 234v8 M504.3 234v8" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.8"/>
<path d="M539.9 280v8 M541.4 280v8 M541.4 280v8 M542.4 280v8 M543.3 280v8 M544.3 280v8 M548.5 280v8 M548.6 280v8 M555.0 280v8 M555.1 280v8 M570.6 280v8 M570.6 280v8 M570.7 280v8 M572.3 280v8" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.8"/>
<rect x="596.2" y="176" width="68.5" height="12" rx="3" fill="currentColor" fill-opacity="0.35"/>
<text x="664.7" y="200" font-size="10.5" fill="currentColor" fill-opacity="0.6" text-anchor="end">run 10</text>
<path d="M604.3 234v8 M604.6 234v8 M607.7 234v8 M607.9 234v8 M608.0 234v8 M610.4 234v8 M611.4 234v8 M612.8 234v8 M614.7 234v8 M617.3 234v8 M620.4 234v8 M624.5 234v8 M626.2 234v8 M630.1 234v8 M635.5 234v8 M641.9 234v8 M644.0 234v8 M648.3 234v8 M656.3 234v8 M658.9 234v8 M660.1 234v8 M661.3 234v8 M662.7 234v8 M663.8 234v8" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.8"/>
<rect x="20" y="300" width="18" height="8" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="44" y="308" font-size="11" fill="currentColor" fill-opacity="0.6">a run</text>
<rect x="92" y="300" width="18" height="8" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="116" y="308" font-size="11" fill="currentColor" fill-opacity="0.6">three runs on Pillar at once</text>
<path d="M290 298 v10" stroke="currentColor" stroke-width="1.2"/>
<text x="298" y="308" font-size="11" fill="currentColor" fill-opacity="0.6">one merged pull request</text>
<text x="664" y="308" font-size="11" text-anchor="end" fill="currentColor" fill-opacity="0.45">times in UTC</text></svg>

## How the loop works

I wrote up what the loop is made of, and where each piece stands now, in [](/posts/software-factory-primitives). For PR Bar the work tracker was GitHub issues. For Pillar and the homelab it was Orca, a task app I build, where the loop's questions for me became decisions.

## What changed between runs

Very little stayed fixed across the eight days of runs 1 to 9. The orchestrator model, the cold reviewer and [the merge gate](https://github.com/ky1ejs/kstack/blob/main/plugins/agent-loop/harness/merge-gate.sh) did. Almost everything around them changed.

- **The loop.** About 60 pull requests merged into [kstack](https://github.com/ky1ejs/kstack), the repo the loop lives in, between run 1 and run 8. The agent loop went from version 0.1 to 0.15.26. Most changes came straight out of a run that had just gone wrong, and a resumed run picked them up. Once it didn't: run 5 started with the old merge hook still loaded. After each run, an agent read its logs for where the loop got in its own way and filed each problem as [an issue on kstack](https://github.com/ky1ejs/kstack/issues), and cold reviews of the loop's own PRs added more.
- **The tracker.** PR Bar used GitHub issues. On the evening of Dec 12, during run 2, Orca gained decisions as their own records, emails when a decision or task waits on me, and a task graph. Run 3 moved the open questions into the new decision records, seven of them in about two minutes.
- **My rules.** On Dec 12 Pillar adopted my engineering rules. On Dec 13 at 11:40 I dropped the rule that a pull request must be up to date with main before it merges. At 20:37 the same day I made dead code checks, APIs generated from a schema and CI that tests only what changed mandatory. Run 8 started two minutes later to apply them to Pillar.

Run 10 came two days later, on loop 0.15.69, with all seven cost changes below in place and Opus 5.5 instead of Fable running its rounds.

So the costs and timings below describe a loop that was being rebuilt while it ran, not one loop measured ten times.

## What the loop costs

Fable orchestrated runs 0 to 9, and Opus 5.5 ran run 10's rounds. All eleven cost about $4,655 at API list prices: $1,528 for run 0 on Cut and about $3,125 for the ten loop runs. For runs 0 to 9 I priced every model request in the session transcripts at list prices, and for run 10 I used Claude Code's own total, also at list prices, so a subscription plan bills differently, and GitHub Actions minutes and my own time are not included. The breakdowns below cover runs 1 to 8, about $2,035 across 575 subagents and 105 reviewed pull requests. Runs 9 and 10 came after I did the analysis.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 328" width="100%" role="img" aria-label="Cost of each run at API list prices, and its cost per merged pull request. Run 0 on Cut: &#36;1,528, &#36;33 a pull request over 46. Run 1 PR Bar: &#36;202, &#36;9 over 22. Runs 2 to 8 on Pillar: &#36;625, &#36;30 over 21; &#36;172 and &#36;15 with nothing merged; &#36;98, &#36;33 over 3; &#36;361, &#36;14 over 25; &#36;375, &#36;29 over 13; &#36;187, &#36;21 over 9. Run 9 homelab: &#36;365, &#36;26 over 14. Run 10 Pillar: &#36;725, &#36;30 over 24." style="max-width:680px;font-size:13px;font-family:inherit">
<text x="20" y="20" font-size="12" fill="currentColor" fill-opacity="0.55">Cost of each run at API list prices</text>
<text x="150" y="44" font-size="11.5" font-weight="600" fill="currentColor" fill-opacity="0.7">Total cost</text>
<text x="450" y="44" font-size="11.5" font-weight="600" fill="currentColor" fill-opacity="0.7">Cost per merged pull request</text>
<text x="20" y="68" font-weight="600" fill="currentColor">Run 0</text>
<text x="70" y="68" font-size="11.5" fill="currentColor" fill-opacity="0.6">Cut</text>
<rect x="150" y="58" width="210.0" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="366.0" y="68" font-size="11.5" fill="currentColor" font-weight="600">&#36;1,528</text>
<rect x="450" y="58" width="130.0" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="586.0" y="68" font-size="11.5" fill="currentColor" font-weight="600">&#36;33</text>
<text x="618.0" y="68" font-size="11" fill="currentColor" fill-opacity="0.55">46 PRs</text>
<text x="20" y="92" font-weight="600" fill="currentColor">Run 1</text>
<text x="70" y="92" font-size="11.5" fill="currentColor" fill-opacity="0.6">PR Bar</text>
<rect x="150" y="82" width="27.8" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="183.8" y="92" font-size="11.5" fill="currentColor" font-weight="600">&#36;202</text>
<rect x="450" y="82" width="35.9" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="491.9" y="92" font-size="11.5" fill="currentColor" font-weight="600">&#36;9</text>
<text x="523.9" y="92" font-size="11" fill="currentColor" fill-opacity="0.55">22 PRs</text>
<text x="20" y="116" font-weight="600" fill="currentColor">Run 2</text>
<text x="70" y="116" font-size="11.5" fill="currentColor" fill-opacity="0.6">Pillar</text>
<rect x="150" y="106" width="85.9" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="241.9" y="116" font-size="11.5" fill="currentColor" font-weight="600">&#36;625</text>
<rect x="450" y="106" width="116.5" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="572.5" y="116" font-size="11.5" fill="currentColor" font-weight="600">&#36;30</text>
<text x="604.5" y="116" font-size="11" fill="currentColor" fill-opacity="0.55">21 PRs</text>
<text x="20" y="140" font-weight="600" fill="currentColor">Run 3</text>
<text x="70" y="140" font-size="11.5" fill="currentColor" fill-opacity="0.6">Pillar</text>
<rect x="150" y="130" width="23.6" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="179.6" y="140" font-size="11.5" fill="currentColor" font-weight="600">&#36;172</text>
<text x="450" y="140" font-size="11" fill="var(--ks-accent)">nothing merged</text>
<text x="20" y="164" font-weight="600" fill="currentColor">Run 4</text>
<text x="70" y="164" font-size="11.5" fill="currentColor" fill-opacity="0.6">Pillar</text>
<rect x="150" y="154" width="2.1" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="158.1" y="164" font-size="11.5" fill="currentColor" font-weight="600">&#36;15</text>
<text x="450" y="164" font-size="11" fill="var(--ks-accent)">nothing merged</text>
<text x="20" y="188" font-weight="600" fill="currentColor">Run 5</text>
<text x="70" y="188" font-size="11.5" fill="currentColor" fill-opacity="0.6">Pillar</text>
<rect x="150" y="178" width="13.5" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="169.5" y="188" font-size="11.5" fill="currentColor" font-weight="600">&#36;98</text>
<rect x="450" y="178" width="127.8" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="583.8" y="188" font-size="11.5" fill="currentColor" font-weight="600">&#36;33</text>
<text x="615.8" y="188" font-size="11" fill="currentColor" fill-opacity="0.55">3 PRs</text>
<text x="20" y="212" font-weight="600" fill="currentColor">Run 6</text>
<text x="70" y="212" font-size="11.5" fill="currentColor" fill-opacity="0.6">Pillar</text>
<rect x="150" y="202" width="49.6" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="205.6" y="212" font-size="11.5" fill="currentColor" font-weight="600">&#36;361</text>
<rect x="450" y="202" width="56.5" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="512.5" y="212" font-size="11.5" fill="currentColor" font-weight="600">&#36;14</text>
<text x="544.5" y="212" font-size="11" fill="currentColor" fill-opacity="0.55">25 PRs</text>
<text x="20" y="236" font-weight="600" fill="currentColor">Run 7</text>
<text x="70" y="236" font-size="11.5" fill="currentColor" fill-opacity="0.6">Pillar</text>
<rect x="150" y="226" width="51.5" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="207.5" y="236" font-size="11.5" fill="currentColor" font-weight="600">&#36;375</text>
<rect x="450" y="226" width="112.9" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="568.9" y="236" font-size="11.5" fill="currentColor" font-weight="600">&#36;29</text>
<text x="600.9" y="236" font-size="11" fill="currentColor" fill-opacity="0.55">13 PRs</text>
<text x="20" y="260" font-weight="600" fill="currentColor">Run 8</text>
<text x="70" y="260" font-size="11.5" fill="currentColor" fill-opacity="0.6">Pillar</text>
<rect x="150" y="250" width="25.7" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="181.7" y="260" font-size="11.5" fill="currentColor" font-weight="600">&#36;187</text>
<rect x="450" y="250" width="81.3" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="537.3" y="260" font-size="11.5" fill="currentColor" font-weight="600">&#36;21</text>
<text x="569.3" y="260" font-size="11" fill="currentColor" fill-opacity="0.55">9 PRs</text>
<text x="20" y="284" font-weight="600" fill="currentColor">Run 9</text>
<text x="70" y="284" font-size="11.5" fill="currentColor" fill-opacity="0.6">Homelab</text>
<rect x="150" y="274" width="50.2" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="206.2" y="284" font-size="11.5" fill="currentColor" font-weight="600">&#36;365</text>
<rect x="450" y="274" width="102.0" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="558.0" y="284" font-size="11.5" fill="currentColor" font-weight="600">&#36;26</text>
<text x="590.0" y="284" font-size="11" fill="currentColor" fill-opacity="0.55">14 PRs</text>
<text x="20" y="308" font-weight="600" fill="currentColor">Run 10</text>
<text x="70" y="308" font-size="11.5" fill="currentColor" fill-opacity="0.6">Pillar</text>
<rect x="150" y="298" width="99.6" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="255.6" y="308" font-size="11.5" fill="currentColor" font-weight="600">&#36;725</text>
<rect x="450" y="298" width="119.0" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="575.0" y="308" font-size="11.5" fill="currentColor" font-weight="600">&#36;30</text>
<text x="607.0" y="308" font-size="11" fill="currentColor" fill-opacity="0.55">24 PRs</text></svg>

I expected the orchestrator to be the bill, because Fable is the most expensive model I use. It was 30%. Authors writing code were the biggest share, and the subagents together, on cheaper models, were 67%.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 332" width="100%" role="img" aria-label="Runs 1 to 8 cost &#36;2,035 at API list prices. By who spent it: authors implementing a task, &#36;713; the orchestrator on Fable, &#36;608; cold reviews and delta checks, &#36;344; authors fixing review findings, &#36;177; not attributed, &#36;63; rebases, &#36;60; tracker updates, &#36;36; other subagents, &#36;34." style="max-width:680px;font-size:13px;font-family:inherit">
<text x="20" y="20" font-size="12" fill="currentColor" fill-opacity="0.55">Runs 1 to 8, &#36;2,035 at API list prices, by who spent it</text>
<text x="20" y="51" font-weight="400" fill="currentColor">Authors implementing a task</text>
<text x="20" y="66" font-size="11" fill="currentColor" fill-opacity="0.55">122 agents</text>
<rect x="250" y="41" width="300.0" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="556.0" y="51" font-size="11.5" font-weight="600" fill="currentColor">&#36;713</text>
<text x="594.0" y="51" font-size="11" fill="currentColor" fill-opacity="0.55">35%</text>
<text x="20" y="85" font-weight="600" fill="var(--ks-accent)">Orchestrator</text>
<text x="20" y="100" font-size="11" fill="currentColor" fill-opacity="0.55">Fable, one per run</text>
<rect x="250" y="75" width="255.8" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="511.8" y="85" font-size="11.5" font-weight="600" fill="currentColor">&#36;608</text>
<text x="549.8" y="85" font-size="11" fill="currentColor" fill-opacity="0.55">30%</text>
<text x="20" y="119" font-weight="400" fill="currentColor">Cold reviews and delta checks</text>
<text x="20" y="134" font-size="11" fill="currentColor" fill-opacity="0.55">241 agents</text>
<rect x="250" y="109" width="144.7" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="400.7" y="119" font-size="11.5" font-weight="600" fill="currentColor">&#36;344</text>
<text x="438.7" y="119" font-size="11" fill="currentColor" fill-opacity="0.55">17%</text>
<text x="20" y="153" font-weight="400" fill="currentColor">Authors fixing review findings</text>
<text x="20" y="168" font-size="11" fill="currentColor" fill-opacity="0.55">57 agents</text>
<rect x="250" y="143" width="74.5" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="330.5" y="153" font-size="11.5" font-weight="600" fill="currentColor">&#36;177</text>
<text x="368.5" y="153" font-size="11" fill="currentColor" fill-opacity="0.55">9%</text>
<text x="20" y="187" font-weight="400" fill="currentColor">Not attributed</text>
<text x="20" y="202" font-size="11" fill="currentColor" fill-opacity="0.55">one log starts late</text>
<rect x="250" y="177" width="26.5" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="282.5" y="187" font-size="11.5" font-weight="600" fill="currentColor">&#36;63</text>
<text x="320.5" y="187" font-size="11" fill="currentColor" fill-opacity="0.55">3%</text>
<text x="20" y="221" font-weight="400" fill="currentColor">Rebases</text>
<text x="20" y="236" font-size="11" fill="currentColor" fill-opacity="0.55">25 agents</text>
<rect x="250" y="211" width="25.2" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="281.2" y="221" font-size="11.5" font-weight="600" fill="currentColor">&#36;60</text>
<text x="319.2" y="221" font-size="11" fill="currentColor" fill-opacity="0.55">3%</text>
<text x="20" y="255" font-weight="400" fill="currentColor">Tracker updates</text>
<text x="20" y="270" font-size="11" fill="currentColor" fill-opacity="0.55">115 agents</text>
<rect x="250" y="245" width="15.1" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="271.1" y="255" font-size="11.5" font-weight="600" fill="currentColor">&#36;36</text>
<text x="309.1" y="255" font-size="11" fill="currentColor" fill-opacity="0.55">2%</text>
<text x="20" y="289" font-weight="400" fill="currentColor">Other subagents</text>
<rect x="250" y="279" width="14.3" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="270.3" y="289" font-size="11.5" font-weight="600" fill="currentColor">&#36;34</text>
<text x="308.3" y="289" font-size="11" fill="currentColor" fill-opacity="0.55">2%</text>
<text x="20" y="320" font-size="11" fill="currentColor" fill-opacity="0.55">subagents ran on cheaper models and were 67% of the bill</text></svg>

Three things surprised me. Turning a goal into tasks cost under $3 in most runs, and checking for my decisions every 5 or 10 minutes cost $40 to $60 across all eight. Small tasks did fine on the smallest model: on PR Bar, 19 such agents cost $8.60 in all and drew blocking findings no more often than the larger model's. And the expensive authors were the ones building a GUI on a machine with no screen. PR Bar's disk image window, Sparkle updates and README screenshot cost $28, 44% of its author spend, because each author found a way to check its own work by trial.

Reviews paid for themselves. On PR Bar, $47 of reviews found six blocking defects, about $8 a defect.

### Waiting is the expensive part

Every request an agent makes re-sends its whole conversation. [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) makes re-reading it cheap, but the cache expires after 5 minutes for subagents and an hour for the orchestrator. Once it expires, the next request writes the whole context into the cache again, and a write costs about 30 times as much per token as a read. On PR Bar, cache writes were 3% of the tokens and 35% of the bill.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 190" width="100%" role="img" aria-label="PR Bar's &#36;194 by token type. Cache reads were 97% of tokens, 378 million, and 38% of the cost, &#36;74. Cache writes were 3% of tokens and 35% of the cost, &#36;69. Output was 0.6% of tokens and 27% of the cost, &#36;52." style="max-width:680px;font-size:13px;font-family:inherit">
<text x="20" y="20" font-size="12" fill="currentColor" fill-opacity="0.55">PR Bar's &#36;194, by token type</text>
<text x="20" y="58" font-weight="600" fill="currentColor">Tokens</text>
<rect x="110.0" y="44" width="522.5" height="20" fill="currentColor" fill-opacity="0.2"/>
<rect x="632.5" y="44" width="14.4" height="20" fill="var(--ks-accent)" fill-opacity="0.9"/>
<rect x="646.9" y="44" width="3.1" height="20" fill="currentColor" fill-opacity="0.55"/>
<text x="110" y="80" font-size="11" fill="currentColor" fill-opacity="0.6">cache reads 97%: 378M</text>
<text x="650" y="80" font-size="11" text-anchor="end" fill="var(--ks-accent)">cache writes 3%, output 0.6%</text>
<text x="20" y="120" font-weight="600" fill="currentColor">Cost</text>
<rect x="110.0" y="106" width="204.5" height="20" fill="currentColor" fill-opacity="0.2"/>
<rect x="314.5" y="106" width="191.1" height="20" fill="var(--ks-accent)" fill-opacity="0.9"/>
<rect x="505.6" y="106" width="144.3" height="20" fill="currentColor" fill-opacity="0.55"/>
<text x="114.0" y="142" font-size="11" fill="currentColor" fill-opacity="0.6">cache reads &#36;74, 38%</text>
<text x="318.5" y="142" font-size="11" fill="var(--ks-accent)" fill-opacity="1">cache writes &#36;69, 35%</text>
<text x="509.6" y="142" font-size="11" fill="currentColor" fill-opacity="0.6">output &#36;52, 27%</text>
<text x="20" y="178" font-size="11" fill="currentColor" fill-opacity="0.55">Writing a context into the cache costs about 30 times as much per token as reading it back.</text></svg>

Across runs 1 to 8, subagents rewrote their whole context 730 times after a gap of 5 minutes or more, for $508, a quarter of the bill. Most came from authors waiting on CI: 475 rewrites ($335) followed a `sleep` loop or [`gh pr checks --watch`](https://cli.github.com/manual/gh_pr_checks), and one author polled 57 times.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 212" width="100%" role="img" aria-label="Subagent context rewrites after a gap of 5 minutes or more in runs 1 to 8, by what the agent was doing just before. Waiting on CI: 475 rewrites, &#36;335. Other commands: 121, &#36;68. Plain replies: 45, &#36;44. Resumed after handing back: 33, &#36;34. Builds and tests: 56, &#36;27. In all, 730 rewrites cost &#36;508, a quarter of the bill." style="max-width:680px;font-size:13px;font-family:inherit">
<text x="20" y="20" font-size="12" fill="currentColor" fill-opacity="0.55">Subagent context rewrites after a gap of 5 minutes or more, runs 1 to 8</text>
<text x="20" y="48" font-weight="600" fill="var(--ks-accent)">Waiting on CI</text>
<text x="20" y="63" font-size="11" fill="currentColor" fill-opacity="0.55">sleep loops and --watch</text>
<rect x="230" y="38" width="300.0" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="536.0" y="48" font-size="11.5" font-weight="600" fill="currentColor">&#36;335</text>
<text x="574.0" y="48" font-size="11" fill="currentColor" fill-opacity="0.6">475 rewrites</text>
<text x="20" y="86" font-weight="400" fill="currentColor">Other commands</text>
<text x="20" y="101" font-size="11" fill="currentColor" fill-opacity="0.55">shell and gh</text>
<rect x="230" y="76" width="60.9" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="296.9" y="86" font-size="11.5" font-weight="600" fill="currentColor">&#36;68</text>
<text x="334.9" y="86" font-size="11" fill="currentColor" fill-opacity="0.6">121 rewrites</text>
<text x="20" y="124" font-weight="400" fill="currentColor">Plain replies</text>
<rect x="230" y="114" width="39.4" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="275.4" y="124" font-size="11.5" font-weight="600" fill="currentColor">&#36;44</text>
<text x="313.4" y="124" font-size="11" fill="currentColor" fill-opacity="0.6">45 rewrites</text>
<text x="20" y="150" font-weight="400" fill="currentColor">Resumed after handing back</text>
<rect x="230" y="140" width="30.4" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="266.4" y="150" font-size="11.5" font-weight="600" fill="currentColor">&#36;34</text>
<text x="304.4" y="150" font-size="11" fill="currentColor" fill-opacity="0.6">33 rewrites</text>
<text x="20" y="176" font-weight="400" fill="currentColor">Builds and tests</text>
<rect x="230" y="166" width="24.2" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="260.2" y="176" font-size="11.5" font-weight="600" fill="currentColor">&#36;27</text>
<text x="298.2" y="176" font-size="11" fill="currentColor" fill-opacity="0.6">56 rewrites</text>
<text x="20" y="200" font-size="11" fill="currentColor" fill-opacity="0.55">730 rewrites, &#36;508 in all: a quarter of the bill for runs 1 to 8</text></svg>

The orchestrator has the same problem on a larger scale. It starts at about 80k to 85k tokens and grows to a median of 460k to 580k, with a peak of 966k. Nothing trims it, so every one of its 3,600 or so requests re-reads all of it: $283 in cache reads. On PR Bar it went from 167k tokens in the first hour to 928k in the eighth, and one compaction after the cache had expired cost $14 by itself. One run waited on me overnight and rewrote about 800k tokens every 85 minutes while it sat idle.

The third cause was the tracker. Every tracker call returned the whole task, which put about 1M tokens into the orchestrator and 3.5M into subagents over the eight runs.

### What I am changing for cost

All seven changes were merged into the loop before run 10, the first run to use them. Run 10 still cost $30 a pull request, more than the earlier Pillar runs' $25, but its pull requests were bigger: about 790 lines each, against about 570. It ran on a different model and had more to build per pull request, so the savings below remain estimates from runs 1 to 8. They overlap a little, so they don't add up exactly.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 298" width="100%" role="img" aria-label="Estimated effect of the seven cost changes on runs 1 to 8, which cost &#36;2,035. Authors stop at a pushed pull request: &#36;300. The orchestrator restarts small: &#36;180. A cheaper parent: &#36;160. Lean tracker writes: &#36;100. An idle stop after an hour: &#36;60. Delta re-reviews: about &#36;50. Short hand-backs: &#36;20. With all seven, about &#36;1,165." style="max-width:680px;font-size:13px;font-family:inherit">
<text x="20" y="20" font-size="12" fill="currentColor" fill-opacity="0.55">Runs 1 to 8 again, with each cost change: an estimate</text>
<path d="M20 236 H660" stroke="currentColor" stroke-opacity="0.25" stroke-width="1"/>
<rect x="20.0" y="66.0" width="64" height="170.0" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="52.0" y="60.0" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">&#36;2,035</text>
<text x="52.0" y="252" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.7">Runs 1 to 8</text>
<text x="52.0" y="266" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.55">as run</text>
<rect x="92.0" y="66.0" width="64" height="25.1" rx="2" fill="var(--ks-accent)" fill-opacity="0.45"/>
<text x="124.0" y="60.0" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">&#8722;&#36;300</text>
<text x="124.0" y="252" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.7">Author stops</text>
<text x="124.0" y="266" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.55">at PR pushed</text>
<rect x="164.0" y="91.1" width="64" height="15.0" rx="2" fill="var(--ks-accent)" fill-opacity="0.45"/>
<text x="196.0" y="85.1" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">&#8722;&#36;180</text>
<text x="196.0" y="252" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.7">Orchestrator</text>
<text x="196.0" y="266" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.55">restarts small</text>
<rect x="236.0" y="106.1" width="64" height="13.4" rx="2" fill="var(--ks-accent)" fill-opacity="0.45"/>
<text x="268.0" y="100.1" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">&#8722;&#36;160</text>
<text x="268.0" y="252" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.7">Cheaper</text>
<text x="268.0" y="266" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.55">parent</text>
<rect x="308.0" y="119.5" width="64" height="8.4" rx="2" fill="var(--ks-accent)" fill-opacity="0.45"/>
<text x="340.0" y="113.5" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">&#8722;&#36;100</text>
<text x="340.0" y="252" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.7">Lean tracker</text>
<text x="340.0" y="266" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.55">writes</text>
<rect x="380.0" y="127.8" width="64" height="5.0" rx="2" fill="var(--ks-accent)" fill-opacity="0.45"/>
<text x="412.0" y="121.8" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">&#8722;&#36;60</text>
<text x="412.0" y="252" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.7">Idle stop</text>
<text x="412.0" y="266" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.55">after 1 hour</text>
<rect x="452.0" y="132.8" width="64" height="4.2" rx="2" fill="var(--ks-accent)" fill-opacity="0.45"/>
<text x="484.0" y="126.8" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">&#8722;&#36;50</text>
<text x="484.0" y="252" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.7">Delta</text>
<text x="484.0" y="266" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.55">re-reviews</text>
<rect x="524.0" y="137.0" width="64" height="2.0" rx="2" fill="var(--ks-accent)" fill-opacity="0.45"/>
<text x="556.0" y="131.0" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">&#8722;&#36;20</text>
<text x="556.0" y="252" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.7">Short</text>
<text x="556.0" y="266" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.55">hand-backs</text>
<rect x="596.0" y="138.7" width="64" height="97.3" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="628.0" y="132.7" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">about &#36;1,165</text>
<text x="628.0" y="252" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.7">With all</text>
<text x="628.0" y="266" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.55">seven</text>
<text x="660" y="288" font-size="11" text-anchor="end" fill="currentColor" fill-opacity="0.45">savings overlap a little, so the total is rough</text></svg>

1. **Authors stop at a pushed pull request.** [A harness script](https://github.com/ky1ejs/kstack/blob/main/plugins/agent-loop/harness/wait-checks.sh) watches CI and starts a fresh fixer only if it goes red. About $300.
2. **The orchestrator restarts at about 250k tokens** and resumes from the tracker. On PR Bar, a parent kept under 200k would have paid $14 for cache reads instead of $34, and skipped the $14 compaction. About $180.
3. **Fable plans the run, and a cheaper parent runs the rounds.** Planning cost under $3 in most runs. A cheaper model reads the cache at the same price and halves output and cache writes. Tracked in [kstack issue 141](https://github.com/ky1ejs/kstack/issues/141). About $160.
4. **Tracker writes don't read the whole task back.** About $100.
5. **A run that only waits on me ends after an hour,** not 8. An answer I give later waits for a restart or a scheduled start. About $60.
6. **Re-reviews after round one are delta checks** unless the diff is large. On PR Bar, 12 of 40 reviews were full re-reviews of fixes to non-blocking findings. $40 to $60.
7. **Subagent hand-backs stay within 10 lines.** About $20.

#### Earlier fixes, from PR Bar

Some of the waste on PR Bar was time rather than tokens. For a quarter of its active minutes no agent was working, and for another 43% only one was.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 152" width="100%" role="img" aria-label="PR Bar's 438 active minutes, by how many agents were working. No agent: 113 minutes, 26%. One: 187, 43%. Two: 111, 25%. Three: 27, 6%." style="max-width:680px;font-size:13px;font-family:inherit">
<text x="20" y="20" font-size="12" fill="currentColor" fill-opacity="0.55">PR Bar: how many agents were working, over its 438 active minutes</text>
<text x="20" y="51" font-weight="600" fill="var(--ks-accent)">No agent</text>
<rect x="130" y="41" width="229.6" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="365.6" y="51" font-size="11.5" font-weight="600" fill="currentColor">113 min</text>
<text x="417.6" y="51" font-size="11" fill="currentColor" fill-opacity="0.55">26%</text>
<text x="20" y="77" font-weight="400" fill="currentColor">One agent</text>
<rect x="130" y="67" width="380.0" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="516.0" y="77" font-size="11.5" font-weight="600" fill="currentColor">187 min</text>
<text x="568.0" y="77" font-size="11" fill="currentColor" fill-opacity="0.55">43%</text>
<text x="20" y="103" font-weight="400" fill="currentColor">Two agents</text>
<rect x="130" y="93" width="225.6" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="361.6" y="103" font-size="11.5" font-weight="600" fill="currentColor">111 min</text>
<text x="413.6" y="103" font-size="11" fill="currentColor" fill-opacity="0.55">25%</text>
<text x="20" y="129" font-weight="400" fill="currentColor">Three agents</text>
<rect x="130" y="119" width="54.9" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="190.9" y="129" font-size="11.5" font-weight="600" fill="currentColor">27 min</text>
<text x="242.9" y="129" font-size="11" fill="currentColor" fill-opacity="0.55">6%</text></svg>

The orchestrator read every "blocked by" link as "do not start", when most only set the merge order. The longest idle stretch, 39 minutes, waited on signing credentials nobody had asked me for. Before the first Pillar run, the loop gained a schedule worked out from the dependency graph that fills every free slot, an intake step that asks for certificates and keys up front, a cold review of the task list before any code, and a ledger so a report like this one takes one command.

The lesson for me is that the price per token mattered less than the time between tokens. An agent that waits with a full context is the most expensive agent in the loop.

## Was it worth it

Yes. About $4,655 bought 178 merged pull requests, roughly $26 each, and I didn't have to nurse the loop to get them. We've not even optimized the loop as far as we could yet to be as cost efficient as possible. What came out was a Cut release backlog cleared down to my own steps, a Mac app I use, a Pillar foundation I run on my phone that now reads, writes and searches mail, and a shared CI runner with 14 of its 23 tasks done.

For scale, here is what others have published per merged pull request. The figures aren't like-for-like. [Jellyfish's](https://jellyfish.co/ai-engineering-trends/) company medians include engineers' pay, while the agent figures count only tokens or infrastructure, and none of them includes the time a person spends writing the goal, answering decisions and reviewing. Pull requests also vary a lot in size and value.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 350" width="100%" role="img" aria-label="Published cost per merged pull request, on a log scale, against my loop. Jellyfish's median company, engineers' pay plus AI: &#36;1,577 a year earlier and &#36;800 now. CampusIQ, tokens only: &#36;29. My loop across all eleven runs, tokens at list prices: &#36;26. AI's direct share of Jellyfish's &#36;838 average: &#36;18. My loop's runs 1 to 8 with the cost changes, an estimate: about &#36;13. On The Spot Development's agent with infrastructure: about &#36;4. These figures are not like-for-like." style="max-width:680px;font-size:13px;font-family:inherit">
<text x="20" y="20" font-size="12" fill="currentColor" fill-opacity="0.55">Published cost per merged pull request, against my loop</text>
<text x="20" y="36" font-size="11" fill="currentColor" fill-opacity="0.45">log scale: each grid line is ten times the last</text>
<path d="M250.0 46 V302" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>
<text x="250.0" y="316" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.5">&#36;1</text>
<path d="M350.0 46 V302" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>
<text x="350.0" y="316" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.5">&#36;10</text>
<path d="M449.9 46 V302" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>
<text x="449.9" y="316" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.5">&#36;100</text>
<path d="M549.9 46 V302" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>
<text x="549.9" y="316" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.5">&#36;1,000</text>
<text x="20" y="67" font-weight="400" fill="currentColor">Median company, a year earlier</text>
<text x="20" y="81" font-size="11" fill="currentColor" fill-opacity="0.55">Jellyfish: engineers' pay plus AI</text>
<rect x="250" y="57" width="319.7" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="575.7" y="67" font-size="11.5" font-weight="600" fill="currentColor">&#36;1,577</text>
<text x="20" y="103" font-weight="400" fill="currentColor">Median company, now</text>
<text x="20" y="117" font-size="11" fill="currentColor" fill-opacity="0.55">Jellyfish: engineers' pay plus AI</text>
<rect x="250" y="93" width="290.2" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="546.2" y="103" font-size="11.5" font-weight="600" fill="currentColor">&#36;800</text>
<text x="20" y="139" font-weight="400" fill="currentColor">CampusIQ</text>
<text x="20" y="153" font-size="11" fill="currentColor" fill-opacity="0.55">tokens only</text>
<rect x="250" y="129" width="146.2" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="402.2" y="139" font-size="11.5" font-weight="600" fill="currentColor">&#36;29</text>
<text x="20" y="175" font-weight="600" fill="var(--ks-accent)">My loop, all eleven runs</text>
<text x="20" y="189" font-size="11" fill="currentColor" fill-opacity="0.55">tokens at list prices</text>
<rect x="250" y="165" width="141.5" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.9"/>
<text x="397.5" y="175" font-size="11.5" font-weight="600" fill="currentColor">&#36;26</text>
<text x="20" y="211" font-weight="400" fill="currentColor">AI's share of a PR</text>
<text x="20" y="225" font-size="11" fill="currentColor" fill-opacity="0.55">Jellyfish: of an &#36;838 average</text>
<rect x="250" y="201" width="125.5" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="381.5" y="211" font-size="11.5" font-weight="600" fill="currentColor">&#36;18</text>
<text x="20" y="247" font-weight="600" fill="var(--ks-accent)">My loop, runs 1 to 8 with the fixes</text>
<text x="20" y="261" font-size="11" fill="currentColor" fill-opacity="0.55">estimate, tokens only</text>
<rect x="250" y="237" width="111.4" height="12" rx="2" fill="var(--ks-accent)" fill-opacity="0.45"/>
<text x="367.4" y="247" font-size="11.5" font-weight="600" fill="currentColor">about &#36;13</text>
<text x="20" y="283" font-weight="400" fill="currentColor">On The Spot Development</text>
<text x="20" y="297" font-size="11" fill="currentColor" fill-opacity="0.55">agent and infrastructure</text>
<rect x="250" y="273" width="60.2" height="12" rx="2" fill="currentColor" fill-opacity="0.35"/>
<text x="316.2" y="283" font-size="11.5" font-weight="600" fill="currentColor">about &#36;4</text>
<text x="20" y="338" font-size="11" fill="currentColor" fill-opacity="0.55">Not like-for-like: the company figures include engineers' pay, the agent figures leave out people's time.</text></svg>

My $26 sits with what other teams spend on AI per pull request. [CampusIQ](https://campusiq.com/blogs/what-we-actually-spend) reports $29 in tokens per merged pull request, from $53,000 over 1,832 of them, and Jellyfish puts AI's direct share at about $18 of an $838 average. [On The Spot Development](https://onthespotdev.com/post/ai-coding-agents-roi) reports about $4 a merged pull request for its agent, across more than 300. All of them are a small fraction of the $800 median that Jellyfish finds once engineers' pay is counted. That comparison flatters the loop, because my own time isn't in my number. And [Uber's benchmark](https://www.uber.com/us/en/blog/uber-swe-benchmark/) found that models it couldn't tell apart on score differed by more than five times in cost per task, which is why model choice is one of my cost changes.

Not all of it was well spent. Run 0 spent most of its $1,528 working one task at a time in one growing conversation, $285 went to three restarts that merged three pull requests, and a numeric goal ended unmet after $375. Most of that loss came from the loop changing under its own runs, and from agents that waited with a full context. Both are fixable.

The part I would not give up is the cold reviewer. Reviews were about 17% of the bill for runs 1 to 8, and none of the 178 pull requests has been reverted.
