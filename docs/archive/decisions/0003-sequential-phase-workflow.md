# ADR 0003: Sequential per-phase agent workflow

**Status:** Decided

**Context:** Considered three options: agents work sequentially per phase, project owner manually triggers each agent, or add a 6th orchestrator agent.

**Decision:** Sequential per phase — each phase runs PM → Designer → Engineer → QA → DevOps in order, fully completing before the next phase starts. No parallel phases.

**Consequence:** Slower than parallel work, but the project owner (solo, learning as they go) can review one clear checkpoint at a time instead of tracking multiple concurrent threads. No orchestrator agent needed at this project's scale.
