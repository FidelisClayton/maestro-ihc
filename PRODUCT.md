# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + shadcn/ui (Vite, Tailwind 4), chosen by Clayton on 2026-12-04. Mocked data only: no API, no backend. Ships as a static build.

## Users

Pedro, the persona from the course deck: a 29-year-old software developer with ADHD and high abilities ("2e"). He runs dozens of AI coding agents across several parallel tasks, sometimes several agents on one task, and also works in a team: reviews colleagues' PRs, attends meetings, reports progress. He already masters the code; orchestrating the agents is what exhausts him.

Secondary audience: the professor and classmates of the Human-Computer Interaction (IHC) course, who watch the prototype demonstrated and may use it in a usability test.

## Product Purpose

Maestro is a harness for orchestrating many AI agents, designed for neurodivergent developers. Its thesis: "a interface diz o estado". Pedro recovers context by looking at the screen, never by asking an agent what happened. The interface takes the role of working memory.

Success: Pedro finishes and delivers what he started, sees progress without being bombarded, and ends the day with energy.

This project is an HTML prototype of that proposal for the IHC course: an interactive mock with a scenes menu that jumps to any state of Pedro's day.

## Positioning

Two orchestrators filter what reaches Pedro and choose when. The task orchestrator groups repeated requests and resolves trivial ones by policy or past decision. The main orchestrator holds requests during a focus block, picks when each one reaches Pedro, and shows where to focus. Neither is a chat to consult; they organise what the screen shows. Maestro is based on T3 Code's UI (threads, chat, visual response components) plus this orchestration layer.

## Operating Context

- **Bottlenecks (from the task analysis):** answering agents (perceive the request, recover context, decide, resume the previous activity) and finishing tasks (merge, PR, deploy, mark done).
- **Flows to demonstrate:** A, triage of agent requests into the decision inbox and visual decision cards answered by shortcut; B, consolidated review of a whole task and guided finishing; C, resuming after a break via "Onde eu estava?" and the day timeline.
- **Mock scenario:** tasks "Bug de login", "Tela de relatórios", "Refatoração", and "PR da colega" (code review). Times and numbers are illustrative.

## Capabilities and Constraints

- Everything is mocked; no real agents, API or persistence.
- Interface language is Brazilian Portuguese.
- Desktop app screen; the demo runs on a laptop or a projector.
- Prototype-only controls (the scenes menu) stay visually separate from the product UI and can be hidden during a usability test.

## Brand Commitments

- Status semantics from the deck: green circle = agent working, grey square = stopped, yellow/amber triangle = waits for Pedro, check mark = part done (deck pages 7 and 15). Color always comes with shape and text.
- "Você parou aqui" marker and Ctrl + Backspace to return to it.
- Visual direction stated by Clayton: "calmo, focado, Apple like". Dark theme by default, with a light theme.
- 2026-12-04 feedback: more color. Blue is the primary color (primary actions, selection, links, focus); amber stays reserved for "espera Pedro", green for working. Agent replies should show code, charts and flowcharts instead of walls of text.

## Evidence on Hand

- Course deck: "Harness Otimizado para Desenvolvedores Neurodivergentes" (16 slides: persona, cognitive traits to design decisions, HTA, panel mock, three UML activity flows, citations and visual artifacts). (16 slides: persona, cognitive traits to design decisions, HTA, panel mock, three UML activity flows, citations and visual artifacts).
- T3 Code (open-source agent harness) is the base UI this prototype evolves from (apps/web uses shadcn "base-mira" style on @base-ui/react, lucide icons).
- No real usage data, users or metrics exist; never invent them.

## Product Principles

- The screen holds the state; Pedro never has to ask.
- Protect focus: requests wait for a chosen moment unless urgent.
- Every request arrives with its context summarised.
- Finishing is guided: a task is done only when Pedro reviews the whole set.
- Decide once: decisions are recorded with their reason so they are not asked again.

## Accessibility & Inclusion

Designed for ADHD, autism and high abilities: low interruption, color never alone (shape + text), keyboard shortcuts for frequent actions, reduced-motion support, calm density with detail on demand.
