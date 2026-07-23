# 🤖 Multi-Agent AI System Architecture

> **Note for AI Assistants**: This is a human-facing architectural overview. Active rules and machine guardrails live in [`AGENTS.md`](../AGENTS.md) and [`knowledge/`](../knowledge/).

**Let It Beans Coffee** is built using a collaborative **6-Agent AI Team** system. Rather than relying on a single monolithic AI prompt, each AI agent operates with a specific role, domain responsibility, and strict boundary rules defined in `agents/`.

---

## 👥 The 6-Agent AI Team

```
                    ┌────────────────────────┐
                    │   Project Owner (User) │
                    └───────────┬────────────┘
                                │
                    ┌───────────▼────────────┐
                    │    Product Manager     │ (docs/prd/)
                    └───────────┬────────────┘
                                │
          ┌─────────────────────┴─────────────────────┐
          │                                           │
┌─────────▼──────────┐                     ┌──────────▼─────────┐
│   Designer Agent   │                     │  Architect Agent   │
│ (UI/UX & Themes)   │                     │  (Tech Stack & ADR)│
└─────────┬──────────┘                     └──────────┬─────────┘
          │                                           │
          └─────────────────────┬─────────────────────┘
                                │
                    ┌───────────▼────────────┐
                    │  Full-Stack Engineer   │ (src/ & docs/API_REFERENCE.md)
                    └───────────┬────────────┘
                                │
          ┌─────────────────────┴─────────────────────┐
          │                                           │
┌─────────▼──────────┐                     ┌──────────▼─────────┐
│      QA Agent      │                     │    DevOps Agent    │
│(Audit & Security)  │                     │(Docker & Deploy)   │
└────────────────────┘                     └────────────────────┘
```

### 1. Product Manager Agent (`agents/product-manager.md`)
- **Focus**: Requirements gathering, PRD creation (`docs/prd/phase-N.md`), user story mapping, and feature scoping.
- **Protocol Owner**: Ensures PRDs match project goals before handing off to Designer and Architect.

### 2. Designer Agent (`agents/designer.md`)
- **Focus**: User interface flows, aesthetic guidelines, Tailwind CSS tokens, dynamic micro-animations, and responsive layout standards.
- **Artifact Output**: UI flow document (`docs/architecture/phase-N-ui-flow.md`) and design system updates.

### 3. Architect Agent (`agents/architect.md`)
- **Focus**: Technical stack governance, database schema modeling (Prisma), ADR creation (`docs/decisions/`), and security architecture.
- **Rule**: Protects stack decisions (e.g. Next.js App Router + Docker Postgres) against unvetted technology changes.

### 4. Full-Stack Engineer Agent (`agents/engineer.md`)
- **Focus**: Code implementation (`src/`), API route handlers, component architecture, client/server state management (Zustand/NextAuth).
- **Mandatory Duty**: **Every** time an API endpoint is created or modified, the Engineer Agent MUST update `docs/API_REFERENCE.md`.

### 5. QA Agent (`agents/qa.md`)
- **Focus**: Test verification (Jest), regression checks, edge-case testing, and security audits (Red Team analysis, OWASP Top 10 compliance).
- **Gatekeeper**: Rejects tasks if API endpoints are undocumented or if money/auth logic lacks automated tests.

### 6. DevOps Agent (`agents/devops.md`)
- **Focus**: Docker containerization (`Dockerfile`, `docker-compose.yml`), environment setup, backup automation scripts, and deployment governance.
- **Artifact Output**: Append deployment logs to `docs/architecture/deploy-log.md`.

---

## 🔄 Task Protocol & Workflow Pipeline

The team tracks all work using a file-based Kanban board located in `tasks/`:

```
tasks/
├── backlog/         # Future feature proposals
├── todo/            # Ready for assignment
├── in-progress/     # Currently being worked on
├── review/          # Completed by Engineer/Designer, pending QA check
├── done/            # Verified and closed
└── archive/         # Archived completed task logs
```

### The 5-Step "Done" Protocol
A task is **NEVER** marked as `done` until all 5 conditions are fulfilled in the same session:
1. **Task board file moved** to `tasks/done/`.
2. **Relevant `docs/` updated** (PRDs, API routes in `docs/API_REFERENCE.md`, Architecture).
3. **ADR logged** in `docs/decisions/` if a technical choice was made.
4. **Knowledge base updated** in `knowledge/` if a coding standard or convention was introduced.
5. **Handoff note generated** using `prompts/templates/task-handoff-template.md`.

---

## 📜 Architectural Decision Records (ADRs)

Key technical choices are permanently recorded under `docs/decisions/`:
- `0001`: PostgreSQL in Docker on Self-Managed VPS
- `0004`: Login & Bilingual (TH/EN) Core Architecture
- `0006`: Prisma ORM Integration
- `0009`: Soft-Delete Strategy for Products & Orders
- `0010`: Security & Customer Management Architecture
- `0012`: Payment Slip Verification & Race Condition Logic
- `0013`: Hybrid Cart Strategy (Zustand + Database Sync)
