# ☕ Let It Beans Coffee — Specialty E-Commerce Platform

[English](#english) | [ภาษาไทย](#ภาษาไทย)

**🌟 Live Demo / ดูตัวอย่างเว็บไซต์จริง:** [https://let-it-beans.pla2taught.cloud/en](https://let-it-beans.pla2taught.cloud/en)

<img src="https://res.cloudinary.com/jeh0l3hp/image/upload/v1785147882/demo_onobeh.webp" alt="Let It Beans Coffee Preview" width="100%" />

---

<a name="english"></a>
## 🇬🇧 English

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7.8-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?style=flat-square&logo=docker)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

A modern, high-aesthetic, bilingual (Thai/English) specialty coffee e-commerce web application. Built with Next.js (App Router), PostgreSQL in Docker, NextAuth, and Cloudinary. Designed and built via a collaborative **6-Agent AI Team system**.

> 💡 **Educational & Experimental Purpose Notice**: This project is developed strictly for **educational purposes and experimental learning** on multi-agent AI team workflows and modern e-commerce web application development. It is **not intended for commercial use**.

---

### 🌟 Key Features

- **🌐 Full Bilingual Support (TH / EN)**: Dynamic locale switching with localized metadata, URLs, and product descriptions powered by `next-intl`.
- **🛍️ Specialty Catalog & Variants**: Custom single-origin coffee bean listings with taste notes, elevation, roast levels, and size variants (250g, 500g, 1000g).
- **🛒 Dynamic Cart & Stock Reservation**: Real-time client state management via `Zustand` with transaction-safe stock reservation during checkout.
- **🔐 Multi-Provider Authentication**: NextAuth authentication supporting Credentials (Email/Password), Google OAuth, and LINE Login OAuth.
- **💳 PromptPay QR & Slip Verification**: Automated Thai PromptPay QR code generation, client-side slip image cropping, and Cloudinary upload.
- **📊 Admin Dashboard & Analytics**: Revenue analytics (`Recharts`), sales filters (7d / 30d / 1y), best-sellers, top VIP buyers, order status management, and CSV exports (UTF-8 BOM).
- **🛡️ Security & Privacy**: OWASP Top 10 compliance, CSRF protection, strict security headers (CSP, HSTS, X-Frame-Options), Next.js 16 Proxy rate limiting, and GDPR account anonymization.

---

### 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router, Standalone Output, Proxy) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS v4 + Vanilla CSS Variables |
| **Database** | PostgreSQL 15 running in Docker |
| **ORM** | Prisma ORM v7 with `@prisma/adapter-pg` |
| **Authentication** | NextAuth.js v4 (JWT Strategy) |
| **State Management** | Zustand |
| **Internationalization** | `next-intl` |
| **Cloud Storage** | Cloudinary (Avatars, Payment Slips, Product Images) |
| **Containerization** | Docker & Docker Compose |

---

### 📁 Repository Structure

```
let-it-beans-coffee/
├── .agents/                 # Workspace-specific AI agent rules & task board protocols
├── agents/                  # 6 AI Agent role definitions (PM, Designer, Architect, etc.)
├── docs/                    # Complete Project Documentation (SSOT)
│   ├── SYSTEM_ARCHITECTURE.md # System architecture & infrastructure specs
│   ├── DATABASE_SCHEMA.md     # Authoritative Prisma data models & GDPR rules
│   ├── API_REFERENCE.md       # REST API endpoints, access levels & payloads
│   ├── SECURITY_AUDIT_REPORT.md # Security audit findings & headers matrix
│   ├── AI_AGENT_SYSTEM.md     # Multi-agent AI team architecture & workflow
│   └── DEVELOPMENT_HISTORY.md # Timeline of Phase 1-8 development
├── knowledge/               # SSOT Guidelines
│   ├── coding-standards.md  # Quality, testing & commit standards
│   └── ui-guidelines.md     # Design tokens & Tailwind CSS standards
├── prisma/                  # Database schema & seed scripts
├── public/                  # Static assets & brand media
├── src/
│   ├── app/                 # Next.js App Router ([locale] pages & API routes)
│   ├── components/          # Reusable UI components & admin controls
│   ├── i18n/                # Internationalization routing & request config
│   ├── lib/                 # Prisma, NextAuth, Cloudinary & validation schemas
│   ├── store/               # Zustand state stores
│   ├── types/               # TypeScript definitions
│   └── proxy.ts             # Next.js 16 Proxy (Rate limiting & i18n routing)
├── tasks/                   # File-based Kanban board (todo, in-progress, review, done)
├── docker-compose.yml       # Production Docker setup for web & database
├── .env.example             # Environment variable template
├── LICENSE                  # MIT License
└── README.md
```

---

### 🤖 Multi-Agent AI Development System

This project was built using a structured multi-agent AI architecture where specialized agents collaborate across the software lifecycle:

- 📋 **PM Agent**: Scopes features and authors PRDs.
- 🎨 **Designer Agent**: Defines design tokens and UI flows (`knowledge/ui-guidelines.md`).
- 🏛️ **Architect Agent**: Governs tech stack, system architecture (`docs/SYSTEM_ARCHITECTURE.md`), and database models (`docs/DATABASE_SCHEMA.md`).
- 💻 **Engineer Agent**: Writes application code (`src/`), coding standards (`knowledge/coding-standards.md`), and API specs (`docs/API_REFERENCE.md`).
- 🧪 **QA Agent**: Conducts security audits (`docs/SECURITY_AUDIT_REPORT.md`), unit tests, and regression reviews.
- 🚢 **DevOps Agent**: Manages Docker, backup scripts, and deployment pipelines.

For detailed information on how the multi-agent system operates, see [docs/AI_AGENT_SYSTEM.md](docs/AI_AGENT_SYSTEM.md).

---

### 🚀 Quick Start (Local Development)

#### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- npm or pnpm

#### 1. Clone the Repository
```bash
git clone https://github.com/your-username/let-it-beans-coffee.git
cd let-it-beans-coffee
```

#### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

#### 3. Start Database via Docker
```bash
docker compose up -d db
```

#### 4. Run Database Migrations & Seed
```bash
npx prisma db push
npx prisma db seed
```

#### 5. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

### 📌 Attribution & Credits

Product details and coffee bean metadata used as mockup data in this demonstration are sourced from **[Gem Forest Coffee](https://www.facebook.com/GemforestCoffee/)** solely for educational and system testing purposes. No commercial use or copyright infringement is intended.

---

<hr style="height:2px;border-width:0;color:gray;background-color:gray" />

<a name="ภาษาไทย"></a>
## 🇹🇭 ภาษาไทย

เว็บแอปพลิเคชันอีคอมเมิร์ซร้านกาแฟพิเศษ (Specialty Coffee) สองภาษา (ไทย/อังกฤษ) สไตล์โมเดิร์น สวยงาม พัฒนาด้วย Next.js 16 (App Router), PostgreSQL บน Docker, NextAuth และ Cloudinary ออกแบบและพัฒนาผ่านระบบ **ทีม AI 6 เอเจนต์ (6-Agent AI Team system)**

> 💡 **หมายเหตุวัตถุประสงค์การจัดทำ**: โปรเจกต์นี้สร้างขึ้นเพื่อ**การศึกษาและทดลองเรียนรู้การใช้งานทีม AI Agents (Multi-Agent AI System)** รวมถึงการทดลองสร้าง E-Commerce Web Application เท่านั้น **ไม่มีการนำไปใช้ในเชิงพาณิชย์แต่อย่างใด**

---

### 🌟 ฟีเจอร์หลัก

- **🌐 รองรับ 2 ภาษาเต็มรูปแบบ (ไทย / อังกฤษ)**: เปลี่ยนภาษาแบบไดนามิก ครอบคลุมทั้ง metadata, URL และรายละเอียดสินค้า ขับเคลื่อนโดย `next-intl`
- **🛍️ แคตตาล็อกกาแฟพิเศษ & ตัวเลือกขนาด**: รายการเมล็ดกาแฟ Single-origin พร้อม Taste Notes, ความสูงพื้นที่ปลูก (masl), ระดับการคั่ว และขนาดบรรจุ (250g, 500g, 1000g)
- **🛒 ตะกร้าสินค้า & การจองสต็อกแบบไดนามิก**: จัดการสถานะฝั่งไคลเอนต์ด้วย `Zustand` พร้อมระบบจองสต็อกสินค้าที่ปลอดภัยด้วย Database Transaction ขณะชำระเงิน
- **🔐 ระบบเข้าสู่ระบบหลากหลายช่องทาง**: รองรับการเข้าสู่ระบบผ่าน NextAuth ทั้งระบบบัญชีทั่วไป (Email/Password), Google OAuth และ LINE Login OAuth
- **💳 สแกน PromptPay QR & อัปโหลดสลิป**: สร้าง PromptPay QR Code อัตโนมัติ พร้อมระบบตัดครอบรูปภาพสลิปชำระเงินฝั่งหน้าเว็บ และอัปโหลดไปยัง Cloudinary
- **📊 แดชบอร์ดผู้ดูแลระบบ & วิเคราะห์ยอดขาย**: กราฟวิเคราะห์รายได้ (`Recharts`), ตัวกรองยอดขาย (7 วัน / 30 วัน / 1 ปี), สินค้าขายดี, ลูกค้า VIP, ระบบจัดการสถานะคำสั่งซื้อ และการส่งออกข้อมูลเป็น CSV (รองรับ UTF-8 BOM สำหรับภาษาไทย)
- **🛡️ ความปลอดภัยและความเป็นส่วนตัว**: ปฏิบัติตามมาตรฐาน OWASP Top 10, ป้องกัน CSRF, กำหนด Security Headers เข้มงวด (CSP, HSTS, X-Frame-Options), ระบบ Rate Limiting ผ่าน Next.js 16 Proxy และระบบลบบัญชีตามมาตรฐาน GDPR (Anonymization)

---

### 🏗️ เทคโนโลยีที่ใช้ (Tech Stack)

| ส่วนประกอบ | เทคโนโลยี |
|---|---|
| **Framework** | Next.js 16 (App Router, Standalone Output, Proxy) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS v4 + Vanilla CSS Variables |
| **Database** | PostgreSQL 15 รันบน Docker |
| **ORM** | Prisma ORM v7 ร่วมกับ `@prisma/adapter-pg` |
| **Authentication** | NextAuth.js v4 (JWT Strategy) |
| **State Management** | Zustand |
| **Internationalization** | `next-intl` |
| **Cloud Storage** | Cloudinary (รูปโปรไฟล์, สลิปชำระเงิน, รูปสินค้า) |
| **Containerization** | Docker & Docker Compose |

---

### 📁 โครงสร้างโปรเจกต์

```
let-it-beans-coffee/
├── .agents/                 # กฎและ Task Board Protocol เฉพาะของ AI Agent ใน Workspace
├── agents/                  # นิยามบทบาทของทีม AI 6 เอเจนต์ (PM, Designer, Architect ฯลฯ)
├── docs/                    # เอกสารประกอบโปรเจกต์ทั้งหมด (SSOT)
│   ├── SYSTEM_ARCHITECTURE.md # สถาปัตยกรรมระบบและข้อกำหนดโครงสร้างพื้นฐาน
│   ├── DATABASE_SCHEMA.md     # โมเดลข้อมูล Prisma และกฎ GDPR
│   ├── API_REFERENCE.md       # ข้อมูลรายละเอียด REST API Endpoints
│   ├── SECURITY_AUDIT_REPORT.md # รายงานการตรวจสอบความปลอดภัยและ Security Headers
│   ├── AI_AGENT_SYSTEM.md     # สถาปัตยกรรมและเวิร์กโฟลว์ของระบบทีม AI
│   └── DEVELOPMENT_HISTORY.md # ประวัติการพัฒนา Phase 1-8
├── knowledge/               # แนวปฏิบัติและมาตรฐาน (SSOT Guidelines)
│   ├── coding-standards.md  # มาตรฐานคุณภาพโค้ด การทดสอบ และ Commit
│   └── ui-guidelines.md     # มาตรฐาน Design Tokens และ Tailwind CSS
├── prisma/                  # Schema ฐานข้อมูล และสคริปต์ Seed ข้อมูลเริ่มต้น
├── public/                  # ไฟล์รูปภาพ static และสื่อของแบรนด์
├── src/
│   ├── app/                 # Next.js App Router (หน้าเพจ [locale] และ API routes)
│   ├── components/          # คอมโพเนนต์ UI ที่ใช้ซ้ำ และหน้าควบคุม Admin
│   ├── i18n/                # คอนฟิกการจัดการภาษาและการจัดเส้นทาง
│   ├── lib/                 # ยูทิลิตี้ Prisma, NextAuth, Cloudinary และ Validation Schema
│   ├── store/               # Zustand state stores
│   ├── types/               # TypeScript Definitions
│   └── proxy.ts             # Next.js 16 Proxy (จัดการ Rate limiting & i18n routing)
├── tasks/                   # กระดานงาน Kanban แบบไฟล์ (todo, in-progress, review, done)
├── docker-compose.yml       # คอนฟิก Docker สำหรับการรัน Web และ Database
├── .env.example             # แม่แบบไฟล์ Environment Variable
├── LICENSE                  # สัญญาอนุญาต MIT License
└── README.md
```

---

### 🤖 ระบบการพัฒนาซอฟต์แวร์ด้วยทีม AI (Multi-Agent AI System)

โปรเจกต์นี้ถูกสร้างขึ้นโดยใช้สถาปัตยกรรม AI Multi-Agent แบบเป็นระบบ ซึ่งเอเจนต์ผู้เชี่ยวชาญในแต่ละด้านจะทำงานร่วมกันตลอดวงจรการพัฒนาซอฟต์แวร์:

- 📋 **PM Agent**: กำหนดขอบเขตฟีเจอร์และเขียนเอกสาร PRDs
- 🎨 **Designer Agent**: กำหนด Design Tokens และ UI Flows (`knowledge/ui-guidelines.md`)
- 🏛️ **Architect Agent**: ควบคุมเทคโนโลยี, สถาปัตยกรรมระบบ (`docs/SYSTEM_ARCHITECTURE.md`) และโมเดลฐานข้อมูล (`docs/DATABASE_SCHEMA.md`)
- 💻 **Engineer Agent**: เขียนโค้ดแอปพลิเคชัน (`src/`), มาตรฐานโค้ด (`knowledge/coding-standards.md`) และเอกสาร API (`docs/API_REFERENCE.md`)
- 🧪 **QA Agent**: ตรวจสอบความปลอดภัย (`docs/SECURITY_AUDIT_REPORT.md`), เขียน Unit Test และทดสอบระบบ
- 🚢 **DevOps Agent**: จัดการ Docker, สคริปต์สำรองข้อมูล และขั้นตอนการ Deploy

อ่านรายละเอียดเพิ่มเติมเกี่ยวกับการทำงานของระบบ Multi-Agent ได้ที่ [docs/AI_AGENT_SYSTEM.md](docs/AI_AGENT_SYSTEM.md)

---

### 🚀 การเริ่มต้นใช้งาน (สำหรับ Local Development)

#### สิ่งที่ต้องเตรียมก่อนเริ่มต้น
- Node.js 20 ขึ้นไป
- Docker & Docker Compose
- npm หรือ pnpm

#### 1. คลองโปรเจกต์ (Clone Repository)
```bash
git clone https://github.com/your-username/let-it-beans-coffee.git
cd let-it-beans-coffee
```

#### 2. ตั้งค่า Environment Variables
คัดลอกไฟล์ `.env.example` เป็น `.env` และกรอกข้อมูลการเชื่อมต่อของคุณ:
```bash
cp .env.example .env
```

#### 3. เริ่มทำงาน ฐานข้อมูล ผ่าน Docker
```bash
docker compose up -d db
```

#### 4. รัน Database Migrations & Seed ข้อมูลเริ่มต้น
```bash
npx prisma db push
npx prisma db seed
```

#### 5. เริ่มรัน Development Server
```bash
npm run dev
```
เปิดบราวเซอร์ไปที่ [http://localhost:3000](http://localhost:3000)

---

### 📜 ประวัติการพัฒนา (Development History)

ดูรายละเอียดสรุปขั้นตอนการพัฒนาและหมุดหมายทั้งหมดตั้งแต่เวอร์ชันแรกเริ่มจนถึง MVP ได้ที่ [docs/DEVELOPMENT_HISTORY.md](docs/DEVELOPMENT_HISTORY.md)

---

### 📌 แหล่งที่มาของข้อมูลสินค้า (Attribution & Credits)

รายละเอียดและข้อมูลเมล็ดกาแฟตัวอย่างที่ใช้ในการ Mockup ระบบนี้ นำมาจากร้าน **[Gem Forest Coffee](https://www.facebook.com/GemforestCoffee/)** เพื่อใช้เป็นข้อมูลสมมติในการทดสอบระบบและศึกษาการพัฒนาเท่านั้น มิได้มีวัตถุประสงค์ในเชิงพาณิชย์ หรือแอบอ้างความเป็นเจ้าของลิขสิทธิ์ข้อมูลดังกล่าวแต่อย่างใด

---

### 📄 สัญญาอนุญาต (License)

เผยแพร่ภายใต้สัญญาอนุญาต MIT License ดูรายละเอียดเพิ่มเติมที่ [LICENSE](LICENSE)
