# ADR 0002: Add a dedicated QA Agent

**Status:** Decided

**Context:** Initial team draft had 4 agents (PM, Designer, Engineer, DevOps). Money-handling flows (checkout, payment status) need explicit testing, and "tested by whom" was previously undefined.

**Decision:** Add a QA Agent between Engineer and DevOps. QA runs tests (not just reviews code), checks phase acceptance criteria, and regression-tests auth/payment flows on any change that touches them.

**Consequence:** No phase reaches DevOps until every task in that phase is in `tasks/done/`, cleared by QA.
