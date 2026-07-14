# ADR 0004: Login required and bilingual UI from v1

**Status:** Decided (carried over from earlier planning — not re-opened in the latest restructuring)

**Context:** Alternatives considered: guest checkout instead of forced login (lower cart-abandonment risk), and Thai-only UI at launch with English added later.

**Decision:** Project owner chose to require login before purchase, and to support Thai + English from the first version, despite the added complexity of two extra systems (auth, i18n) before the core purchase flow is proven.

**Consequence:** MVP has more moving parts than a bare-minimum store. Engineer Agent must build auth and i18n in Phase 1/3 rather than deferring them. Revisit only if the project owner explicitly asks to reconsider — do not silently change this.
