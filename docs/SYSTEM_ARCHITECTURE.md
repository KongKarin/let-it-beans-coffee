# 🏛️ System Architecture — Let It Beans Coffee

> **Living Document**: Authoritative reference for the production-grade MVP architecture.

---

## 📐 High-Level Architecture Overview

**Let It Beans Coffee** is a full-stack, specialty coffee e-commerce web application built on Next.js App Router and containerized PostgreSQL.

```
                                  ┌──────────────────────────┐
                                  │      Client Browser      │
                                  └────────────┬─────────────┘
                                               │
                                               │ HTTPS / REST / Server Components
                                               ▼
                                  ┌──────────────────────────┐
                                  │    Next.js App Router    │
                                  │ (Standalone Node Server) │
                                  └────┬───────────┬─────────┘
                                       │           │
                     ┌─────────────────┘           └─────────────────┐
                     │                                               │
                     ▼                                               ▼
       ┌──────────────────────────┐                    ┌──────────────────────────┐
       │   PostgreSQL (Docker)    │                    │    Cloudinary Service    │
       │ (Users, Orders, Products)│                    │(Slips, Avatars, Products)│
       └──────────────────────────┘                    └──────────────────────────┘
```

---

## 🛠️ Core Technology Stack

| Layer | Component | Technology | Description |
|---|---|---|---|
| **Frontend & Backend** | Application Framework | Next.js 16 (App Router) | Server Components, Server Actions, Client State |
| **Language** | Type System | TypeScript 5 | Strict typing across DB, API, and UI |
| **Styling** | Design Tokens & CSS | Tailwind CSS v4 + Vanilla CSS | Warm coffee-themed design system |
| **Database** | Relational Storage | PostgreSQL 15 (Docker) | Self-managed containerized database |
| **ORM** | Data Access | Prisma ORM v7 | Type-safe queries & soft-delete middleware |
| **Authentication** | Identity & Session | NextAuth.js v4 | JWT strategy (Credentials, Google, LINE) |
| **State Management**| Client Store | Zustand | Persistent local storage & cart sync |
| **Internationalization**| i18n Engine | `next-intl` | Dual language (Thai / English) routing |
| **Media Storage** | Cloud CDN | Cloudinary | Payment slips, user avatars, product images |

---

## 🔒 Security Architecture

1. **Role-Based Access Control (RBAC)**:
   - `user`: Standard customer access.
   - `admin`: Full administrative access to manage products, orders, and customer data.
2. **Security Headers (`next.config.ts`)**:
   - `Content-Security-Policy` (CSP) restricting script execution and image domains.
   - `Strict-Transport-Security` (HSTS).
   - `X-Frame-Options: DENY` & `X-Content-Type-Options: nosniff`.
3. **Infrastructure Security**:
   - Database port (`5432`) kept strictly internal to the Docker network.
   - Environment variables loaded via container environment, eliminating hardcoded secrets.
