# AGENTS.md — Global Rules & Pointer Index for AI Agents

> **Single Source of Truth (SSOT) Architecture**: To prevent rule drift and duplicate token overhead, detailed specs live in dedicated files. Follow the pointers below.

## 📍 Single Source of Truth (SSOT) Directory Index

| Domain | Authoritative Path (SSOT) | Description |
|---|---|---|
| **System Architecture** | [`docs/SYSTEM_ARCHITECTURE.md`](docs/SYSTEM_ARCHITECTURE.md) | High-level system design & security architecture |
| **Database Schema** | [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md) | Authoritative Prisma data models & GDPR rules |
| **API Specifications** | [`docs/API_REFERENCE.md`](docs/API_REFERENCE.md) | REST API endpoints, access levels, & payloads |
| **Security Audit** | [`docs/SECURITY_AUDIT_REPORT.md`](docs/SECURITY_AUDIT_REPORT.md) | OWASP Top 10 findings & headers matrix |
| **Tech Stack** | [`docs/SYSTEM_ARCHITECTURE.md`](docs/SYSTEM_ARCHITECTURE.md) | Official tech stack & infrastructure specs |
| **Coding Standards** | [`knowledge/coding-standards.md`](knowledge/coding-standards.md) | Quality, testing, & commit standards |
| **UI/UX System** | [`knowledge/ui-guidelines.md`](knowledge/ui-guidelines.md) | Design tokens & Tailwind CSS standards |
| **Agent Roles** | [`agents/`](agents/) | Role definitions (`architect.md`, `engineer.md`, etc.) |
| **Task Protocol** | [`.agents/rules/task-board-protocol.md`](.agents/rules/task-board-protocol.md) | Mandatory 5-step "Done" Kanban protocol |
| **Honest Logging** | [`.agents/rules/honest-documentation-protocol.md`](.agents/rules/honest-documentation-protocol.md) | 100% authentic learning log rule |

---

## 🛡️ Critical Safety Guardrails (Non-Negotiable)

1. **Production DB**: Never write to or alter the production database without explicit project-owner confirmation.
2. **Deployments**: Never deploy to VPS or remote servers without explicit approval.
3. **Destructive Actions**: Never delete files, git branches, or database records without explicit confirmation.
4. **Secrets & Credentials**: Never commit `.env`, API keys, or credentials — check before every commit.
5. **Server Validation**: Validate all user inputs server-side using Zod schemas.

---

## 📌 Core Operating Principles

- **Single Source of Truth (SSOT)**: Always enforce SSOT architecture to eliminate redundant documents, duplicate specs, and unused code. Keep project context ultra-lean and token-efficient.
- **Archive Isolation**: AI agents must strictly ignore `docs/archive/` and `tasks/archive/` during searches and context scans unless explicitly instructed by the project owner.
- **Git Conventions**: Branch naming `phase-N/short-task-name`, commit format `[phase-N][agent] short description`. (Project owner merges to `main` by hand).
- **i18n Standard**: Bilingual support (TH/EN) is required on every customer-facing screen, not optional per-page.
- **Communication & Honesty**: Be concise, transparent, and 100% authentic. Highlight trade-offs and security findings accurately without embellishment.
