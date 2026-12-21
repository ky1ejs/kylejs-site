---
title: Software Factory Primitives
description: The primitives you need to focus on to make an autonomous agentic development loop possible.
date: 2026-12-19T12:00:00Z
areas: [coding]
shareArt:
  kind: steps
  caption: Most pivotal components
  steps:
    - Decisions
    - Code health
    - Review and merge
    - Feedback intake
---

> [!NOTE] Read with its companion post
> I've split what I've learned from running autonomous software factories into two parts: the key primitives that make a factory effective (this post) and a detailed report of my journey from zero to full-blown factory definition with those primitives: [](/posts/agent-loop-runs).

**My software factory so far**, from eleven runs on four projects:

- **178** pull requests merged, and none reverted.
- **192 hours** of loop time, with up to three loops at once.
- **60** decisions put to me, and everything else left to the agents.
- **About $26** a pull request at API list prices.

## Introduction

2026 is ending how it started: everyone is obsessed with spec-driven development and autonomous loops.

At the beginning of the year, most experiments with software factories (~autonomous loops) produced more hype than results, with the codebase often devolving into a sloppy, unreasonable and buggy mess that couldn't be maintained.

As we round out 2026, models are dramatically better than they were at the start of the year. Our understanding of how to use them has advanced significantly too, as has the quality of the tooling and infrastructure we've built to support them.

Earlier this year, as summer came to a close, I found myself getting more and more fed up with merging the PRs that my 4-10 parallel agents were making since most of the time there was little for me to do other than ask my agent to respond to a review that had come in from a reviewing agent or press the merge button. This is all thanks to the advances in model output and in AI PR review sophistication. 

In other words, I was ready to cross over from level 7 to level 8 of Steve Yegge's stages of AI-assisted coding (shared [here](https://addyosmani.com/blog/code-agent-orchestra/) by Addy Osmani), from managing 10+ agents by hand to having an automated orchestration system (~agent loop).

## What I want you to walk away with
1. Confidence to try out automated software factories in your own projects.
2. An understanding of what areas of your loop you should invest most in.

## What is a software factory?

A software factory is a system of AI agents that takes raw work in (bugs, feature ideas, incidents) and ships software out, with humans only focusing on setting the goals and sometimes signing off at a few gates or providing direction when unknowns are unearthed through iteration. Agents plan and split the work and build in parallel, a separate agent reviews each change, agents ship the PRs themselves, and what happens in production feeds the next plan. Generating code is the easy part. Making sure it's correct is what most of the primitives below are for.

The term goes back to 1968, when [Bob Bemer](https://en.wikipedia.org/wiki/Bob_Bemer) described a [software factory](https://en.wikipedia.org/wiki/Software_factory) as an environment with "measures and controls for productivity and quality". Looping this environment without human invocation is a recent addition to the Software Factory term in the AI era. 

As mentioned in Lauren Tan's talk [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g), keeping track of the work and its quality is crucial to maintaining a healthy software factory. This is what our job as software engineers is becoming: ensure the quality bars and loop definition are such that the product can solve the targeted problem as rapidly as possible with indefinite consistent quality.

Bob highlights that record-keeping is essential for a software factory. As with many things that the AI era has emphasized, this will not be new to you; we've been keeping plenty of telemetry and metrics for years, it's just that AI supercharges and amplifies the benefits of them. 

## Further watching/reading on Software Factories

The three main takeaways I had from Lauren Tan's [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g) talk are:
1. AI is an amplifier – it will repeat the patterns and issues present in your codebase and processes.
2. Ensuring quality is all about pushing rules into deterministic processes and automated checks and avoiding them being in probabilistic reasoning (e.g. code comments, AGENTS.md).
3. Your job as an engineer is to work on the quality systems and loop definition to durably scale the loop to produce reliable software that delivers the intended value consistently.

Her talk also stated that 70%+ of her token spend is actually on PR review and verification, which she felt was the right approach.

More reading:
- [What's a "software factory" anyway? by Gergely Orosz](https://newsletter.pragmaticengineer.com/p/what-is-a-software-factory)
- [Software Factories by Addy Osmani](https://addyosmani.com/blog/software-factories/)

## How I landed on and tested these primitives

I've been experimenting with an autonomous software factory by defining [an `agent-loop` plugin](https://github.com/ky1ejs/kstack/tree/main/plugins/agent-loop). After having run the loop on 4 different projects (two iOS apps, [Cut](https://cut.watch) and [Pillar](https://github.com/ky1ejs/pillar); one macOS app, [PR Bar](https://github.com/ky1ejs/pr-bar); and a handful of services running in my [homelab](https://github.com/ky1ejs/homelab)) and making tens of iterations on the workflow and tooling, I feel I've gained a good sense of the key primitives and capabilities that are required to make the loop produce quality output in a cost-effective way.

You can read a deep dive into my runs so far with my loop in this post: [](/posts/agent-loop-runs).

### `agent-loop`
*[See here in kstack](https://github.com/ky1ejs/kstack/tree/main/plugins/agent-loop)*

<svg id="lp-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 250" width="100%" role="img" aria-label="The loop: plan, run, ship and learn, with signals feeding back into the plan. You can be asked for a decision at any stage." style="max-width:680px;font-size:13px;font-family:inherit">
  <defs>
    <marker id="lp-a" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="currentColor"/></marker>
    <marker id="lp-m" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="currentColor" fill-opacity="0.5"/></marker>
    <marker id="lp-o" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="var(--ks-accent)"/></marker>
  </defs>
  <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="70" y="96" width="140" height="60" rx="6"/>
    <rect x="270" y="96" width="140" height="60" rx="6"/>
    <rect x="470" y="96" width="140" height="60" rx="6"/>
    <path d="M610 126 H648 V212 H30 V126 H62" stroke-opacity="0.5" stroke-linecap="butt" marker-end="url(#lp-m)"/>
  </g>
  <g fill="currentColor" stroke="none">
    <rect x="226" y="113" width="10" height="10" rx="1.5"/>
    <rect x="240" y="113" width="10" height="10" rx="1.5"/>
    <rect x="226" y="129" width="10" height="10" rx="1.5"/>
    <rect x="240" y="129" width="10" height="10" rx="1.5" fill-opacity="0.25"/>
    <rect x="433" y="121" width="10" height="10" rx="1.5"/>
  </g>
  <g fill="currentColor" text-anchor="middle">
    <text x="140" y="131" font-weight="600">Plan</text>
    <text x="340" y="131" font-weight="600">Run</text>
    <text x="540" y="131" font-weight="600">Ship and learn</text>
    <text x="238" y="160" fill-opacity="0.55" font-size="11">tasks</text>
    <text x="438" y="160" fill-opacity="0.55" font-size="11">PRs</text>
    <text x="340" y="235" fill-opacity="0.55">crash reports, bugs, a red build and run data become the next plan</text>
  </g>
  <g stroke="var(--ks-accent)" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="340" cy="26" r="9"/>
    <path d="M340 35 V60 M140 92 V60 H540 V92 M340 60 V92" stroke-dasharray="3 5"/>
  </g>
  <g fill="var(--ks-accent)" font-size="12">
    <text x="356" y="30">You</text>
    <text x="330" y="52" text-anchor="end">decisions, at any stage</text>
  </g>
  <g class="ks-motion" aria-hidden="true">
    <g fill="var(--ks-accent)" fill-opacity="0.08" stroke="var(--ks-accent)" stroke-width="2.5">
      <rect x="70" y="96" width="140" height="60" rx="6" opacity="0"><animate attributeName="opacity" dur="8s" repeatCount="indefinite" end="lp-svg.click" values="0;1;1;0;0" keyTimes="0;0.04;0.22;0.27;1"/></rect>
      <rect x="270" y="96" width="140" height="60" rx="6" opacity="0"><animate attributeName="opacity" dur="8s" repeatCount="indefinite" end="lp-svg.click" values="0;0;1;1;0;0" keyTimes="0;0.25;0.29;0.47;0.52;1"/></rect>
      <rect x="470" y="96" width="140" height="60" rx="6" opacity="0"><animate attributeName="opacity" dur="8s" repeatCount="indefinite" end="lp-svg.click" values="0;0;1;1;0;0" keyTimes="0;0.5;0.54;0.72;0.77;1"/></rect>
    </g>
    <circle r="6" fill="var(--ks-accent)" opacity="0"><animateMotion dur="8s" repeatCount="indefinite" end="lp-svg.click" path="M610 126 H648 V212 H30 V126 H62" keyPoints="0;0;1;1" keyTimes="0;0.75;0.98;1" calcMode="linear"/><animate attributeName="opacity" dur="8s" repeatCount="indefinite" end="lp-svg.click" values="0;0;1;1;0" keyTimes="0;0.74;0.76;0.97;1"/></circle>
  </g>
</svg>

## The primitives you should focus on the most
Many of the nine primitives and four foundations I'm going to describe below are mostly solved problems by now. You probably use them individually or collectively already today.

My bet is that the four below are the most pivotal and consequential components of a software factory and they're the ones that aren't solved problems for the majority of us (some companies have some fantastic internal solutions):

If you can only focus on a few of the primitives, **focus on these**:

### 1. **Decisions and judgement routing from humans.** 
Early this year, software factories tended to be implemented as fully automated and unattended. This may not have been a as much of a deliberate choice as it was just out of fun and exploration, but clearly no loop should be defined to _always_ work this way. When a decision needs you, or whoever knows the subject best, the factory should get it to that person quickly. The surface upon which this happens becomes a command center for humans to deliver there judgement and taste across various loops and creates a system of record for decisions as their raised and made.

How can human attention be optimized to make the most valuable and unlocking decisions? ([Decisions](#decisions-your-command-center)).

### 2. **Code health monitoring and auto-fixing.** 
Existing code is one of the biggest influences on the quality that the next agent produces. Ensuring code health is rock solid as PRs merge at machine speed is vital if you want to prevent the factory from collapsing on itself. See ([Watching main and rollback](#7-watching-main-and-rollback)).

### 3. **Gold-standard automated review and PR merging.** 
[Capped cold review](#5-capped-cold-review), and the merge gate in [Watching main and rollback](#7-watching-main-and-rollback).

### 4. **Insights and feedback gathered into the front of the loop.** 
Similarly to code health, with AI being an amplifier and therefore existing code quality being highly influential, another input you should ensure clean signal with is the insights and data that drive future loop runs. See ([Signal intake](#8-signal-intake), [Telemetry and retros](#9-telemetry-and-retros)).

## Additional key primitives for scaled companies
When you have a huge codebase and a large number of product influencers driving direction, you'll probably want to prioritize these too.

### 5. **Great spec and strategy governance and retrieval.** 
Without this, the scale of changes will get out of congruency with a holistic product direction and sense of taste (enshittification at machine speed). ([Specs and strategy](#specs-and-strategy)).

### 6. **A few orchestrating agents who bring continuity to the end-to-end flow.** 
Without this, the chain reaction of agents at each stage could lead to wastage and unintended spend that doesn't lead to a focused outcome. ([Orchestration, isolation and ownership](#4-orchestration-isolation-and-ownership)).

## All the primitives at a glance

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 426" width="100%" role="img" aria-label="Nine primitives in three stages, Plan, Run, and Ship and learn, all standing on four foundations that run under every stage: decisions, the work tracker, specs and strategy, and engineering rules." style="max-width:680px;font-size:13px;font-family:inherit">
<g fill="currentColor"><rect x="20" y="38" width="200" height="178" rx="8" fill-opacity="0.04"/><text x="20" y="24" font-weight="600">Plan</text><rect x="30" y="50" width="180" height="46" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="40" y="78" font-size="11" fill-opacity="0.55">1</text><text x="54" y="78" font-weight="600" font-size="12">Goal definition</text><rect x="30" y="104" width="180" height="46" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="40" y="124" font-size="11" fill-opacity="0.55">2</text><text x="54" y="124" font-weight="600" font-size="12">Decomposition into</text><text x="54" y="139" font-weight="600" font-size="12">a task graph</text><rect x="30" y="158" width="180" height="46" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="40" y="178" font-size="11" fill-opacity="0.55">3</text><text x="54" y="178" font-weight="600" font-size="12">Acceptance criteria and</text><text x="54" y="193" font-weight="600" font-size="12">evidence requirements</text><rect x="240" y="38" width="200" height="178" rx="8" fill-opacity="0.04"/><text x="240" y="24" font-weight="600">Run</text><rect x="250" y="50" width="180" height="46" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="260" y="70" font-size="11" fill-opacity="0.55">4</text><text x="274" y="70" font-weight="600" font-size="12">Orchestration, isolation</text><text x="274" y="85" font-weight="600" font-size="12">and ownership</text><rect x="250" y="104" width="180" height="46" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="260" y="132" font-size="11" fill-opacity="0.55">5</text><text x="274" y="132" font-weight="600" font-size="12">Capped cold review</text><rect x="250" y="158" width="180" height="46" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="260" y="178" font-size="11" fill-opacity="0.55">6</text><text x="274" y="178" font-weight="600" font-size="12">Guardrails, budget</text><text x="274" y="193" font-weight="600" font-size="12">and stop rules</text><rect x="460" y="38" width="200" height="178" rx="8" fill-opacity="0.04"/><text x="460" y="24" font-weight="600">Ship and learn</text><rect x="470" y="50" width="180" height="46" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="480" y="70" font-size="11" fill-opacity="0.55">7</text><text x="494" y="70" font-weight="600" font-size="12">Watching main</text><text x="494" y="85" font-weight="600" font-size="12">and rollback</text><rect x="470" y="104" width="180" height="46" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="480" y="132" font-size="11" fill-opacity="0.55">8</text><text x="494" y="132" font-weight="600" font-size="12">Signal intake</text><rect x="470" y="158" width="180" height="46" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="480" y="186" font-size="11" fill-opacity="0.55">9</text><text x="494" y="186" font-weight="600" font-size="12">Telemetry and retros</text><rect x="20" y="224" width="640" height="36" rx="6" fill-opacity="0.12"/><text x="36" y="247" font-weight="600" font-size="12.5">Decisions</text><text x="644" y="247" text-anchor="end" font-size="12" fill-opacity="0.6">what you decided, and what waits on you</text><rect x="20" y="268" width="640" height="36" rx="6" fill-opacity="0.12"/><text x="36" y="291" font-weight="600" font-size="12.5">Work tracker</text><text x="644" y="291" text-anchor="end" font-size="12" fill-opacity="0.6">goals, tasks and who owns what</text><rect x="20" y="312" width="640" height="36" rx="6" fill-opacity="0.12"/><text x="36" y="335" font-weight="600" font-size="12.5">Specs and strategy</text><text x="644" y="335" text-anchor="end" font-size="12" fill-opacity="0.6">where the product is going</text><rect x="20" y="356" width="640" height="36" rx="6" fill-opacity="0.12"/><text x="36" y="379" font-weight="600" font-size="12.5">Engineering rules</text><text x="644" y="379" text-anchor="end" font-size="12" fill-opacity="0.6">how software gets built</text><text x="340" y="414" text-anchor="middle" fill-opacity="0.55">Every stage stands on the same four foundations</text></g></svg>

| #   | Stage             | Primitive                                     | Type <span class="ks-tip"><button type="button" class="ks-tip-button" aria-label="What the Type column means" aria-describedby="tip-type">?</button><span role="tooltip" id="tip-type" class="ks-tip-text">The Type column says what kind of thing each primitive is:<br><strong>Process:</strong> something the loop runs, like a review or watching main.<br><strong>Record:</strong> something written down that agents read later, like specs, rules and decisions.<br><strong>Tool:</strong> something the loop works in, like the work tracker.<br>A process that leaves a record is both, like goal definition, which leaves a goal in the work tracker.</span></span> | Lives In <span class="ks-tip"><button type="button" class="ks-tip-button" aria-label="What the Lives In column means" aria-describedby="tip-lives-in">?</button><span role="tooltip" id="tip-lives-in" class="ks-tip-text">The Lives In column says where each primitive sits. Every process is written in the loop's skill, so the column names what else it touches:<br><strong>Wiki:</strong> long-lived docs the agents read into their context.<br><strong>Work tracker, Git, PR, CI, code host:</strong> tools the loop calls, and where most records end up.<br><strong>Hooks:</strong> the harness. Scripts that run outside the agent and block or check what it does.<br><strong>Private bucket:</strong> each run's saved records.</span></span> |
| --- | ----------------- | --------------------------------------------- | ---------------- | -------------------------------- |
|     | 🧱 Foundation     | Specs and strategy                            | Record           | Wiki                             |
|     | 🧱 Foundation     | Engineering rules                             | Record           | Wiki + CI                        |
|     | 🧱 Foundation     | Decisions                                     | Record           | Work tracker                     |
|     | 🧱 Foundation     | Work tracker                                  | Tool             | Work tracker                     |
| 1   | 📝 Plan           | Goal definition                               | Process + Record | Work tracker                     |
| 2   | 📝 Plan           | Decomposition into a task graph               | Process + Record | Work tracker                     |
| 3   | 📝 Plan           | Acceptance criteria and evidence requirements | Process + Record | Work tracker + PR                |
| 4   | 🏃 Run            | Orchestration, isolation and ownership        | Process          | Hooks + Git                      |
| 5   | 🏃 Run            | Capped cold review                            | Process + Record | Hooks + PR                       |
| 6   | 🏃 Run            | Guardrails, budget and stop rules             | Process          | Hooks + code host + work tracker |
| 7   | 🚀 Ship and learn | Watching main and rollback                    | Process + Record | Hooks + CI + work tracker        |
| 8   | 🚀 Ship and learn | Signal intake                                 | Process + Record | Work tracker                     |
| 9   | 🚀 Ship and learn | Telemetry and retros                          | Process + Record | Hooks + private bucket           |

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 300" width="100%" role="img" aria-label="Where primitives live. Specs and strategy and engineering rules come from a wiki into the agent's context. The agent calls tooling: the work tracker, which holds tasks and decisions, GitHub and CI. A harness of hooks around the agent checks every call out. The wiki and the work tracker are foundations." style="max-width:680px;font-size:13px;font-family:inherit">
  <defs>
    <marker id="lv-a" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="currentColor"/></marker>
  </defs>
  <g fill="currentColor" stroke="none">
    <rect x="20" y="104" width="136" height="88" rx="6" fill-opacity="0.12"/>
    <rect x="522" y="62" width="140" height="56" rx="6" fill-opacity="0.12"/>
    <rect x="200" y="124" width="228" height="96" rx="4" fill-opacity="0.05"/>
  </g>
  <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="166" y="44" width="296" height="216" rx="14" stroke-dasharray="2 6" stroke-opacity="0.6"/>
    <rect x="186" y="80" width="256" height="156" rx="8"/>
    <path d="M214 176 H380 M214 190 H404 M214 204 H340" stroke-opacity="0.3"/>
    <rect x="522" y="134" width="140" height="44" rx="6"/>
    <rect x="522" y="194" width="140" height="44" rx="6"/>
    <path d="M156 148 H190" stroke-linecap="butt" marker-end="url(#lv-a)"/>
    <path d="M428 128 H468 C 498 128, 492 90, 522 90"/>
    <path d="M428 156 H522"/>
    <path d="M428 184 H468 C 498 184, 492 216, 522 216"/>
  </g>
  <g stroke="currentColor" stroke-width="3" stroke-linecap="round">
    <path d="M462 122 v12 M462 150 v12 M462 178 v12"/>
  </g>
  <g fill="currentColor">
    <text x="20" y="94" font-weight="600">Wiki</text>
    <text x="32" y="138" font-weight="600" font-size="12">Specs and</text>
    <text x="32" y="153" font-weight="600" font-size="12">strategy</text>
    <text x="32" y="176" font-weight="600" font-size="12">Engineering rules</text>
    <text x="166" y="32" font-weight="600">Harness</text>
    <text x="230" y="32" fill-opacity="0.55">hooks check what leaves the agent</text>
    <text x="200" y="103" font-weight="600">Agent</text>
    <text x="212" y="146" font-weight="600" font-size="12">Context</text>
    <text x="212" y="162" fill-opacity="0.55" font-size="12">skill, goal, specs, rules</text>
    <text x="522" y="50" font-weight="600">Tooling</text>
    <text x="534" y="86" font-weight="600" font-size="12">Work tracker</text>
    <text x="534" y="104" fill-opacity="0.6" font-size="11">tasks and decisions</text>
    <text x="592" y="161" text-anchor="middle">GitHub</text>
    <text x="592" y="221" text-anchor="middle">CI</text>
  </g>
  <g fill="currentColor">
    <rect x="20" y="276" width="12" height="12" rx="2" fill-opacity="0.12"/>
    <text x="40" y="286" font-size="12" fill-opacity="0.6">Foundations: long-lived, outside any one goal</text>
  </g>
</svg>

## **Decisions**: your command center

> [!NOTE] Before we dive in…
> Before we go deeper into each primitive, I want to pay special attention to the primitive that improved my `agent-loop` experience the most: **Decisions**.
>
> After kicking off the loop, all you'll do is respond to decisions as/when you can. Decisions will indicate what is blocked until you make the decision, helping you and your agent prioritize where your judgment goes first.

Prior to experimenting with loops, all the primitives listed in the table above are things that most of us have been using separately, without a loop, for most of 2026. Decisions are something I've not seen handled in the way I've been using them, so they're the thing I want to highlight in this post.

Decisions are a record of something an agent cannot move forward on without your direction or action. We've had these for most of 2026 within the chat scroll of an agent session; they usually put up a question, some options with a recommended one and a free-text field if none of the options match what you want.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 310" width="100%" role="img" aria-label="Mock-up of an agent asking for a decision in its chat: a question, two options with one recommended, and a third to type your own answer." style="max-width:680px;font-size:13px;font-family:inherit">
<g font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"><rect x="20" y="10" width="640" height="270" rx="10" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/><path d="M20 40 H660" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/><circle cx="40" cy="25" r="5" fill="currentColor" fill-opacity="0.25"/><circle cx="58" cy="25" r="5" fill="currentColor" fill-opacity="0.25"/><circle cx="76" cy="25" r="5" fill="currentColor" fill-opacity="0.25"/><text x="340" y="29" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity="0.5">agent session</text><rect x="36" y="120" width="608" height="44" rx="4" fill="var(--ks-accent)" fill-opacity="0.10"/><text x="44.0" y="64" fill="currentColor">● I need one answer before I can wire up crash reporting.</text><text x="59.6" y="104" fill="currentColor" font-weight="700">Which crash reporter should the app use?</text><text x="59.6" y="136" fill="var(--ks-accent)" font-weight="700">&gt; 1. Sentry (recommended)</text><text x="98.6" y="154" fill="currentColor" fill-opacity="0.55">Free tier covers the volume and has an iOS SDK</text><text x="75.2" y="180" fill="currentColor">2. Firebase Crashlytics</text><text x="98.6" y="198" fill="currentColor" fill-opacity="0.55">Free, but adds Google's SDK to the app</text><text x="75.2" y="224" fill="currentColor">3. Type something else…</text><text x="59.6" y="264" fill="currentColor" fill-opacity="0.55">Enter to select · arrows to move · Esc to cancel</text><text x="340" y="300" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="12" font-family="inherit">A mock-up of a decision asked in an agent's chat</text></g></svg>

When you're running at loop speed, with 3+ subagents working on separate tasks, progress floods into the agent session non-stop. Each question and its context get buried, so finding and managing decisions in the scrollback becomes hard work.

So, I moved decisions out of the chat and into my work management tool, [Orca](https://github.com/ky1ejs/orca) (you can think of it as my own version of [Jira](https://www.atlassian.com/software/jira) or [Linear](https://linear.app)).

<figure class="ks-screens">

![Orca's decisions page: three questions waiting on me, each asked by the loop and blocking one task](../../assets/posts/images/agent-loop/orca-decisions.png)

<figcaption>Decisions waiting on me in Orca, in a demo workspace.</figcaption>
</figure>

When the loop is running, I get notified by email from Orca about decisions that wait on me. The decision shows me which work is blocked by the decision and the loop does its best to find other things to keep its subagents busy with until it has an answer for the decision, polling or listening via webhook to Orca.

<figure class="ks-screens">

![One decision in Orca: the question, its background, three options with the loop's recommendation, a box for my answer, and the task waiting on it](../../assets/posts/images/agent-loop/orca-decision.png)

<figcaption>One decision: the background, the options with the loop’s pick and why, and the task that waits on it.</figcaption>
</figure>

<svg id="dc-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 310" width="100%" role="img" aria-label="Decisions: an agent that needs you raises a decision in the work tracker's list of decisions, and that task gives up its slot to the next ready task, so three keep running. You get an email and answer there." style="max-width:680px;font-size:13px;font-family:inherit">
  <defs>
    <marker id="dc-a" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="currentColor"/></marker>
    <marker id="dc-m" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="currentColor" fill-opacity="0.5"/></marker>
    <marker id="dc-o" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="var(--ks-accent)"/></marker>
  </defs>
  <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="60" cy="96" r="12"/><circle cx="60" cy="146" r="12" stroke-dasharray="3 4" stroke-opacity="0.55"/><circle cx="60" cy="196" r="12"/><circle cx="60" cy="256" r="12"/>
    <path d="M72 96 H160 M72 196 H160 M72 256 H160" stroke-linecap="butt" marker-end="url(#dc-a)"/>
    <path d="M72 146 H140"/>
    <rect x="262" y="40" width="250" height="196" rx="8"/>
    <path d="M262 74 H512 M262 112 H512 M262 150 H512 M262 188 H512" stroke-opacity="0.15"/>
  </g>
  <rect x="263" y="113" width="248" height="36" fill="var(--ks-accent)" fill-opacity="0.08"/>
  <g fill="currentColor">
    <text x="60" y="66" text-anchor="middle" font-weight="600">Agents</text>
    <text x="180" y="100" fill-opacity="0.55" font-size="12">keeps going</text>
    <text x="180" y="200" fill-opacity="0.55" font-size="12">keeps going</text>
    <text x="180" y="260" fill-opacity="0.55" font-size="12">next task takes its slot</text>
    <text x="278" y="62" font-weight="600">Decisions</text>
    <text x="498" y="62" text-anchor="end" fill-opacity="0.55" font-size="12">2 open</text>
    <g font-size="12">
      <text x="296" y="97">Revert a commit on main?</text>
      <text x="296" y="135">Which crash reporter?</text>
      <text x="296" y="173" fill-opacity="0.55">Keep the v1 API for a release?</text>
      <text x="296" y="211" fill-opacity="0.55">Name for the settings screen?</text>
    </g>
    <g font-size="11" fill-opacity="0.55" text-anchor="end">
      <text x="498" y="97">Plan</text>
      <text x="498" y="135">Run</text>
      <text x="498" y="173">Ship</text>
      <text x="498" y="211">Run</text>
    </g>
    <text x="340" y="300" text-anchor="middle" fill-opacity="0.55">The blocked task gives up its slot, so three keep running</text>
  </g>
  <circle cx="284" cy="93" r="4" fill="var(--ks-accent)"/>
  <circle cx="284" cy="131" r="4" fill="var(--ks-accent)"/>
  <g fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M280.5 169 l2.5 2.5 5 -5.5 M280.5 207 l2.5 2.5 5 -5.5"/>
  </g>
  <g stroke="var(--ks-accent)" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M150 138 v16 M158 138 v16" stroke-width="3"/>
    <path d="M168 146 H272" stroke-dasharray="3 5"/>
    <circle cx="616" cy="138" r="10"/>
    <path d="M512 112 C 548 92, 580 98, 600.5 122.5" stroke-linecap="butt" marker-end="url(#dc-o)"/>
    <path d="M606 150 C 584 174, 548 176, 520 162" stroke-linecap="butt" marker-end="url(#dc-o)"/>
  </g>
  <g fill="var(--ks-accent)" font-size="12">
    <text x="154" y="172" text-anchor="middle">waits</text>
    <text x="616" y="168" text-anchor="middle" font-size="13">You</text>
    <text x="556" y="92" text-anchor="middle">email</text>
    <text x="560" y="190" text-anchor="middle">answer</text>
  </g>
  <g class="ks-motion" aria-hidden="true" fill="var(--ks-accent)">
    <circle r="6" opacity="0"><animateMotion dur="7s" repeatCount="indefinite" end="dc-svg.click" path="M168 146 H272" keyPoints="0;1;1" keyTimes="0;0.15;1" calcMode="linear"/><animate attributeName="opacity" dur="7s" repeatCount="indefinite" end="dc-svg.click" values="0;1;1;0;0" keyTimes="0;0.02;0.15;0.18;1"/></circle>
    <circle r="6" opacity="0"><animateMotion dur="7s" repeatCount="indefinite" end="dc-svg.click" path="M512 112 C 548 92, 580 98, 600.5 122.5" keyPoints="0;0;1;1" keyTimes="0;0.2;0.4;1" calcMode="linear"/><animate attributeName="opacity" dur="7s" repeatCount="indefinite" end="dc-svg.click" values="0;0;1;1;0;0" keyTimes="0;0.19;0.21;0.4;0.43;1"/></circle>
    <circle cx="616" cy="138" r="10" opacity="0" fill-opacity="0.3"><animate attributeName="opacity" dur="7s" repeatCount="indefinite" end="dc-svg.click" values="0;0;1;1;0;0" keyTimes="0;0.41;0.44;0.56;0.6;1"/></circle>
    <circle r="6" opacity="0"><animateMotion dur="7s" repeatCount="indefinite" end="dc-svg.click" path="M606 150 C 584 174, 548 176, 520 162" keyPoints="0;0;1;1" keyTimes="0;0.6;0.8;1" calcMode="linear"/><animate attributeName="opacity" dur="7s" repeatCount="indefinite" end="dc-svg.click" values="0;0;1;1;0;0" keyTimes="0;0.59;0.61;0.8;0.83;1"/></circle>
    <circle cx="60" cy="146" r="12" fill="none" stroke="var(--ks-accent)" stroke-width="2" opacity="0"><animate attributeName="opacity" dur="7s" repeatCount="indefinite" end="dc-svg.click" values="0;0;1;1;0" keyTimes="0;0.82;0.86;0.96;1"/></circle>
  </g>
</svg>

Decisions have become my judgement router – this is where I give the most value to my efforts across all my loops. It also naturally creates a log of all our past reasoning, which is gold for future product changes, bug fixing efforts and more.

**How the loop handles them:**
- **Where they live:** the work tracker stores them. My agent-loop has adapters for various work trackers. Orca, my own work tracker tool, has a first-class model for Decisions. Where trackers do not have this, the loop's [adapters](https://github.com/ky1ejs/kstack/tree/main/plugins/agent-loop/skills/agent-loop/trackers) define how [Decisions](https://github.com/ky1ejs/kstack/blob/main/plugins/agent-loop/skills/agent-loop/DECISIONS.md) are stored and managed.
- **No repeats:** before raising a decision, an agent checks the open ones. If one already asks the same thing, it adds its task to that one.
- **Up front:** when the loop takes a goal, it asks everything only I can answer in one batch, so I'm not pulled in halfway through.
- **Waiting:** the task that waits gives up its slot. The loop checks for my answer less often the longer it waits, and stops once my answer is the only thing left.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 176" width="100%" role="img" aria-label="What happens to a decision: the loop first checks the open decisions and joins a matching one. Otherwise it raises a new one, up front in one batch where it can. The task that waits gives up its slot while the loop checks for an answer less often over time. Only you answer, and the work picks back up." style="max-width:680px;font-size:13px;font-family:inherit">
<defs><marker id="df-a" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="currentColor"/></marker></defs><rect x="20" y="40" width="148" height="60" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="32" y="65" font-weight="600" fill="currentColor">Check open ones</text><text x="32" y="84" font-size="11" fill="currentColor" fill-opacity="0.6">joins a matching one</text><path d="M168 70.0 H176" stroke="currentColor" stroke-width="1.5" stroke-linecap="butt" marker-end="url(#df-a)"/><rect x="184" y="40" width="148" height="60" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="196" y="65" font-weight="600" fill="currentColor">Raise</text><text x="196" y="84" font-size="11" fill="currentColor" fill-opacity="0.6">up front, in one batch</text><path d="M332 70.0 H340" stroke="currentColor" stroke-width="1.5" stroke-linecap="butt" marker-end="url(#df-a)"/><rect x="348" y="40" width="148" height="60" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="360" y="65" font-weight="600" fill="currentColor">Wait</text><text x="360" y="84" font-size="11" fill="currentColor" fill-opacity="0.6">task gives up its slot</text><path d="M496 70.0 H504" stroke="currentColor" stroke-width="1.5" stroke-linecap="butt" marker-end="url(#df-a)"/><rect x="512" y="40" width="148" height="60" rx="6" fill="none" stroke="var(--ks-accent)" stroke-width="1.5"/><text x="524" y="65" font-weight="600" fill="var(--ks-accent)">Answer</text><text x="524" y="84" font-size="11" fill="currentColor" fill-opacity="0.6">work picks back up</text><path d="M352 132 H480" stroke="currentColor" stroke-opacity="0.3" stroke-width="1"/><path d="M356 126 V138" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M362 126 V138" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M370 126 V138" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M381 126 V138" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M396 126 V138" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M416 126 V138" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M442 126 V138" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M476 126 V138" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><text x="352" y="158" font-size="11" fill="currentColor" fill-opacity="0.6">checks, less often over time</text><path d="M422 100 V118" stroke="currentColor" stroke-opacity="0.3" stroke-width="1" stroke-dasharray="2 3"/><text x="586" y="128" text-anchor="middle" font-size="11" fill="var(--ks-accent)">only you answer</text><text x="340" y="22" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity="0.55">What happens to a decision</text></svg>

Now let's get into all the other primitives...

## 🧱 Foundations

We went through Decisions, one of the four foundations, in the section above. The other three aren't steps in the loop either. Every agent reads them, at every stage: the loop shapes tasks with them, authors build to them and the reviewer checks against them.

### Specs and strategy

**Why:** a goal covers one run. Something has to say where the product is going across runs, or each goal pulls it a slightly different way. In a bigger team that lives in a wiki as specs and strategy docs, and it's what keeps lots of people, and lots of loops, pointed the same way.

**What:** the loop doesn't write specs or strategy. Either the goal brings them, or they already exist and the agents find them when they need them. In my repos, the product's founding doc sits at the root: who it's for, what it replaces, what success looks like in order, what's out of scope, and a build order with numbered requirements. The repo's agent guidance tells every agent to read it before changing behaviour, goals point at its requirements instead of restating them, and the loop's settings cite it for each limit they set. The iOS mail client I'm building has a [full founding doc](https://github.com/ky1ejs/pillar/blob/main/FOUNDING.md). My Mac menu bar app for pull requests does the same on a small scale with [its README](https://github.com/ky1ejs/pr-bar/blob/main/README.md).

### Engineering rules

**Why:** acceptance criteria say what a task has to do. They don't say how I want software built: a dead code check in CI, APIs generated from a schema, CI that tests only what changed, a forced update screen in every app I can't update myself. Without those written down, each author makes its own call and each reviewer argues it again.

**What:** the rules are [a plugin of their own](https://github.com/ky1ejs/kstack/tree/main/plugins/engineering), next to the loop in my [kstack repo](https://github.com/ky1ejs/kstack/), split into areas (any tech, GitHub, dependency updates, iOS platform etc.), and every rule carries its reason, so an agent can tell when one doesn't apply. The loop reads them when it takes a goal, to shape the tasks and to list what needs me first, like a signing identity or a storage bucket. Each author reads the areas its task touches before it writes code, and says in the PR which rule it departs from and why. The cold reviewer checks every PR against them. Four rules are required in every repo, and an agent can't depart from those on its own: only I can, in a decision record. Rules a script can check run in CI too. A repo without the plugin gets the rules from one line in its agent guidance, so there's only ever one copy.

### Work tracker

**Why:** the work tracker is the message broker between the parent agent and its subagents. Tasks, who owns them, progress and decisions all pass through it rather than through any one agent's memory, so a run survives a restart, context windows are clean and humans can see progress and what's blocked at a glance.

**What:** goals, tasks, their links and decisions all live in the work tracker. When an author takes a task, the task is assigned to it and it owns it: it moves the status, writes progress comments and records its stage, and it checks it's still the owner before every write. After every check-in and every stop, the parent comments on the goal item, so the goal's comments read as a running log of the run. When a run restarts, it reads the newest of those comments first, and if the run was waiting on me and nothing has changed, it stops without writing anything. The loop has [adapters](https://github.com/ky1ejs/kstack/tree/main/plugins/agent-loop/skills/agent-loop/trackers) for [Orca](https://github.com/ky1ejs/orca) (my own work tracker), GitHub Issues, GitHub Projects, Linear, Jira and Asana, and each one is proven on a live run. Reading state back costs tokens, so agents ask the work tracker for just the fields they need rather than whole items.

## 📝 Plan the work

### 1. Goal definition

**Why:** a loop with a vague goal stops when it runs out of ideas, not when the work is done. It also can't tell me whether the work did anything.

**What:** I can hand the loop a sentence, a doc or a work tracker item. It fills in a goal file from [a template](https://github.com/ky1ejs/kstack/blob/main/plugins/agent-loop/skills/agent-loop/GOAL.template.md) and asks me only for what it can't work out itself, in one batch, with a draft answer for each so I can mostly say yes. The goal file holds the done criteria and the limits for the run, like whether it may revert a commit on main.

### 2. Decomposition into a task graph

**Why:** small pieces are easier to review, easier to run side by side and cheaper to throw away. And some work has to wait for other work. Without a task dependency graph you either run everything one at a time or let agents trip over each other.

**What:** the loop breaks the goal into tasks of under about 400 changed lines, sized small or large, each with its own acceptance criteria. Each task is an item in the work tracker, under a goal item, and dependencies are real links between them. Only code dependencies count. Two tasks that touch the same files aren't a dependency: they run together and sort it out at merge. Before any author starts, a cold reviewer reads the task list the same way it reads a pull request, because a bad split costs more than any single bad PR. Then the loop reads the plan for anything only I can answer and asks me all of it up front, so I'm not pulled in halfway through.

<figure class="ks-screens">

![A goal in Orca shown as a graph: five tasks, each linked to the tasks it blocks, leading up to the goal](../../assets/posts/images/agent-loop/orca-goal.png)

<figcaption>A goal and its tasks in Orca. The links say which task blocks which.</figcaption>
</figure>

### 3. Acceptance criteria and evidence requirements

**Why:** "done" from an agent means nothing unless it says how it knows. And when I check on a run from my phone, a screenshot tells me more than a diff, so PRs should carry screenshots, GIFs or video for whoever is overseeing the work.

**What:** every criterion names how it will be checked. Every PR carries an evidence table, one row per criterion and how it was verified, and a "Not verified" list for anything it couldn't check. The reviewer reads the criteria, never the author's reasoning, and reruns every row of the evidence table itself, so the table is checked rather than taken on the author's word. Every repo uses the same [PR template](https://github.com/ky1ejs/kstack/blob/main/plugins/engineering/templates/github/pull_request_template.md), so the evidence is always laid out the same way.

## 🏃 Run the work

<svg id="rn-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 300" width="100%" role="img" aria-label="Run: a parent agent keeps three tasks running at once, and a blocked task hands its slot to the next. Each goes from an author to a cold review, round by round, through a merge gate into main, which the loop watches." style="max-width:680px;font-size:13px;font-family:inherit">
  <defs>
    <marker id="rn-a" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="currentColor"/></marker>
    <marker id="rn-m" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="currentColor" fill-opacity="0.5"/></marker>
    <marker id="rn-o" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="var(--ks-accent)"/></marker>
  </defs>
  <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="40" y="18" width="130" height="40" rx="6"/>
    <path d="M60 58 V230 M60 110 H106 M60 175 H106 M60 230 H106" stroke-opacity="0.45"/>
    <path d="M134 110 H256 M284 110 H405 M435 110 H590"/>
    <path d="M134 175 H256 M284 175 H405 M435 175 H590"/>
    <path d="M134 230 H256"/>
    <path d="M284 230 H360" stroke-dasharray="2 6" stroke-opacity="0.5"/>
    <circle cx="120" cy="110" r="14"/><circle cx="270" cy="110" r="14"/>
    <circle cx="120" cy="175" r="14"/><circle cx="270" cy="175" r="14"/>
    <circle cx="120" cy="230" r="14"/><circle cx="270" cy="230" r="14"/>
    <path d="M420 98 l12 12 -12 12 -12 -12z"/>
    <path d="M420 163 l12 12 -12 12 -12 -12z"/>
    <path d="M260 100 C 234 72, 160 70, 136 94.6" stroke-opacity="0.5" stroke-linecap="butt" marker-end="url(#rn-m)"/>
  </g>
  <path d="M600 92 V248" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
  <g fill="currentColor">
    <text x="105" y="43" text-anchor="middle" font-weight="600">Parent agent</text>
    <text x="184" y="43" fill-opacity="0.55">hands out tasks and checks in every ten minutes</text>
    <text x="292" y="88" fill-opacity="0.55" font-size="12">fix, reply, check again</text>
    <text x="120" y="141" text-anchor="middle" font-size="12">Author</text>
    <text x="270" y="141" text-anchor="middle" font-size="12">Cold review</text>
    <text x="420" y="141" text-anchor="middle" font-size="12">Merge gate</text>
    <text x="600" y="82" text-anchor="middle" font-weight="600">main</text>
    <text x="600" y="268" text-anchor="middle" fill-opacity="0.55" font-size="12">watched</text>
    <text x="60" y="288" fill-opacity="0.55">Three tasks at once, each on its own branch and worktree</text>
  </g>
  <g class="ks-motion" aria-hidden="true" fill="var(--ks-accent)">
    <circle r="6" opacity="0"><animateMotion dur="9s" repeatCount="indefinite" end="rn-svg.click" path="M134 110 H256 M260 100 C 234 72, 160 70, 136 94.6 M134 110 H256 H405 H590" calcMode="paced"/><animate attributeName="opacity" dur="9s" repeatCount="indefinite" end="rn-svg.click" values="0;1;1;0" keyTimes="0;0.03;0.95;1"/></circle>
    <circle r="6" opacity="0"><animateMotion begin="2s" dur="6s" repeatCount="indefinite" end="rn-svg.click" path="M134 175 H590" calcMode="paced"/><animate begin="2s" attributeName="opacity" dur="6s" repeatCount="indefinite" end="rn-svg.click" values="0;1;1;0" keyTimes="0;0.04;0.93;1"/></circle>
    <circle r="6" opacity="0"><animateMotion begin="1s" dur="6s" repeatCount="indefinite" end="rn-svg.click" path="M134 230 H256" keyPoints="0;1;1" keyTimes="0;0.4;1" calcMode="linear"/><animate begin="1s" attributeName="opacity" dur="6s" repeatCount="indefinite" end="rn-svg.click" values="0;1;1;0.35;0" keyTimes="0;0.05;0.4;0.9;1"/></circle>
  </g>
</svg>

### 4. Orchestration, isolation and ownership

**Why:** someone has to keep the work moving while I'm away, without agents tripping over each other or pushing somewhere they shouldn't.

**What:**
- **Orchestration:** a parent agent keeps three tasks running (configurable) whenever there's ready work, checks in every ten minutes, and hands each task to an author subagent. The parent runs on the top model, and authors and reviewers on the tier their job needs. A hook enforces the limit of three and the model tiers whenever a subagent starts, so neither depends on the parent remembering them.
- **Decisions:** when an author hits something only I can answer, it reports itself stuck and the parent raises a decision. The task gives up its slot and the next ready task takes it, so the rest of the work keeps moving while I decide.
- **Isolation:** if your subagents already run in their own containers, or as cloud agents, which is how I prefer to run them, each one has its own checkout already. Run locally, the loop gives each task its own [worktree](https://git-scm.com/docs/git-worktree).
- **Ownership:** each task gets its own branch under the loop's prefix, recorded on the task, and the merge gate checks that a PR's branch is still that one. Parallel authors can still change the same lines, so whoever merges second rebases. A rebase that only moves lines keeps its review, and one that changes the code goes back to the reviewer.

### 5. Capped cold review

**Why:** an agent reviewing its own work agrees with itself. I wanted a reviewer that sees only the change, the criteria and the repo's guidance, and tries to break it. Then every comment gets actioned, either fixed or handed to a follow-up task, and gets a reply.

**What:** the reviewer is its own plugin, [`cold-review`](https://github.com/ky1ejs/kstack/tree/main/plugins/cold-review), so I use it outside the loop too. It runs on a strong model, can't write code, and ends its review with a line the merge gate can read. The author fixes, hands off or disputes each comment. Early on this never ended: two early PRs to the loop's own repo took 42 review rounds between them. Now a small fix after a review gets a delta check of just the new diff instead of a full review, and from round three only must-fix findings block. Everything else is batched into one sweep task per PR, so a handful of nits doesn't turn one PR into five. The review is also sized to the change: a one-line fix gets a lighter pass than a new feature.

### 6. Guardrails, budget and stop rules

**Why:** the loop merges its own PRs. Something has to stop it pushing to main, touching credentials, or weakening the checks that gate its own merges. And a loop with no limit will spend money until something else stops it.

**What:** [branch rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) on the code host are the real guard, because they hold whichever agent runs. The loop checks them when it takes a goal. [A hook](https://github.com/ky1ejs/kstack/blob/main/plugins/agent-loop/harness/hard-stops.sh) blocks the rest: pushes to main or off the loop's prefix, credential files, the gate workflows and repo settings. CI is otherwise the loop's to change, but weakening a check needs me. When a repo's settings drift from what the loop expects, it reports that instead of quietly working around it. The hook keeps a short deny list rather than a case for every gap a reviewer finds, and it's verified in Claude Code, Codex and Cursor alike.

A run stops as done, waiting, failing, blocked or over budget, and each stop says what the next agent should do first. Over budget means a dollar limit, not a count of turns, and a kill switch stops every agent in the run at once. To keep cost down, subagents report back to the parent in ten lines, each goal gets a fresh parent, the parent restarts past about 250,000 tokens, only the parent runs on the top model, and no subagent sits on an expiring cache while it waits for CI.

## 🚀 Ship and learn

### 7. Watching main and rollback

**Why:** I don't make PRs wait to be up to date with main, because it slows everything down. So the loop merges on green and watches main, and if main breaks it opens a task to fix it. Sometimes undoing is faster than fixing forward, so it can roll back too.

**What:** the merge gate checks that CI is green on the PR's latest commit, the PR can merge, the latest review has nothing blocking on the current code, every thread has a reply and is resolved, and the follow-up tasks exist. After a merge the loop watches both main and what's deployed. Checks are split into gating and report-only. A red gating check makes a main-fix task, which jumps the queue and gets a slot of its own. Because PRs aren't tested against the merged result, two green PRs can still make a red main. That's the trade I chose, and watching main is how the loop catches it.

The loop may revert a commit on main only if the goal file allows it. Otherwise it fixes forward with a main-fix task. Releases are covered too: new behaviour ships behind a [feature flag](https://martinfowler.com/articles/feature-toggles.html) the loop can turn off, and a bad deploy rolls back to the last good one.

### 8. Signal intake

**Why:** the best source of work is what's already breaking: crash reports, bug reports from testers, a red build. If I have to start every run myself, the loop only works on what I remember to give it.

**What:** a red main becomes a task. So do [crash reports](https://sentry.io/product/error-monitoring/) and bug reports from a tool like [Bugger](https://github.com/ky1ejs/Bugger), an open-source bug reporter I wrote for iOS apps, which land in the work tracker without me copying them over. A rule sets how far the loop trusts tasks someone else filed.

### 9. Telemetry and retros

**Why:** every improvement in [my last post](/posts/agent-loop-runs) came from me reading a run's transcripts and asking an agent to work out where the time and money went. That's a retro done by hand, once per run.

**What:** each run's records are saved privately when a session ends, so I can chart cost, review rounds and idle time across runs and see what to fix next without a one-off analysis.

The loop's own repo gets the same treatment as any project it works on. After a run, an agent reads its logs for where the loop got in its own way, like a hook that blocked the wrong thing or two instructions that disagreed, and files each one as [an issue](https://github.com/ky1ejs/kstack/issues) on the repo where the loop is defined. Cold reviews of the loop's own PRs add more. Those issues become the next round of fixes, so every run on any project makes the loop a little better for the next one.

## Where each rule lives

The question I kept coming back to early on was whether all this belonged in a prompt or in the harness. The answer turned out to be both, with a rule for which goes where.

- **The code host:** branch rules and required checks. They hold whatever agent runs, so the rules that protect main live here first.
- **The harness:** hooks and scripts that block or check something mechanically, like the merge gate.
- **The skill:** everything else, as written guidance.

If breaking a rule costs money or safety, it goes as low in that list as it can. Text gets followed most of the time, and most of the time isn't enough for a push to main.

The other lesson was one home per rule. A week ago the merge gate was described in 13 files, and every review found a copy that had drifted. Now I try to keep each rule in one place with the rest linking to it, and decisions get their own [records](https://martinfowler.com/bliki/ArchitectureDecisionRecord.html) instead of piling into the agent guidance.
