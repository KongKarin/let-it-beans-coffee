# ADR 0007: Add Software Architect Agent

**Date:** 2026-07-15  
**Status:** Accepted  
**Author:** Project Owner  

## Context
After completing Phase 7 (Admin Order Management), a pre-mortem audit revealed 6 architecture-level issues (file upload validation, ephemeral storage, rate limiting, weak secrets, missing customer-facing pages, hardcoded strings) that no existing agent was responsible for catching.

The current 5-agent workflow (PM → Designer → Engineer → QA → DevOps) has clear ownership of *what*, *how it looks*, *how to code it*, *does it work*, and *how to deploy it* — but nobody owns *"is this the right way to structure it?"*.

## Decision
Add a 6th agent: **Software Architect** (`agents/architect.md`).

The Architect activates at two points in the workflow:
1. **After the Designer, before the Engineer** — reviews the phase for cross-cutting architecture concerns (storage, auth, security, data flow) and writes ADRs for any real tradeoffs.
2. **After QA, before DevOps** — pre-deploy review to catch issues that are cheap to fix before launch.

## Alternatives Considered
- **Expand QA's scope** to include architecture review. Rejected because QA's strength is testing *what exists*, not designing *what should exist*. Mixing the roles would dilute QA's focus.
- **Expand Engineer's scope** with a mandatory self-review checklist. Rejected because the Engineer is incentivized to ship fast, and self-review of architecture decisions has a well-known blind-spot problem.

## Consequences
- The phase workflow becomes: PM → Designer → **Architect** → Engineer → QA → **Architect (pre-deploy)** → DevOps.
- ADR authorship is now primarily the Architect's responsibility, though any agent can still write one.
- Slightly more overhead per phase, but justified by the security and structural issues that were missed in Phases 1–7.
