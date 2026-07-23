# Phase 7.2 UI Flow — Design System, Profiles & Admin CRM

**Agent:** UX/UI Designer Agent  
**Phase PRD:** `docs/prd/phase-7.2.md`  
**Architect constraints:** `docs/decisions/0010-phase-7-2-architect-review.md`  
**Design system source:** Figma Page 1 (foundations: colors, type, spacing, components)

---

## Design Token Foundation

All screens MUST use these tokens. Engineer declares them as CSS custom properties in `globals.css`.

### Color Variables
```css
--color-espresso:   #1C1512;   /* dark bg, navbar, footer */
--color-cream:      #FAF6EF;   /* default page background */
--color-sand:       #EFE6D8;   /* borders, dividers, subtle panels */
--color-terracotta: #A85F35;   /* primary CTA buttons, active links, focus rings */
--color-terracotta-light: #C1774A; /* secondary labels, tags */
--color-ink:        #2A211C;   /* headings, body text */
--color-muted:      #7D726D;   /* captions, helper text */
--color-lavender:   #97A0CE;   /* Colombia/El Mirador origin badge */
--color-coral:      #D98A6C;   /* Brazil/Pedra Branca origin badge */
```

### Typography
```
--font-heading: 'Quicksand', sans-serif;      /* h1–h3, card titles */
--font-body:    'Inter', sans-serif;           /* paragraphs, form labels */
--font-mono:    'IBM Plex Mono', monospace;    /* prices, specs, metadata */
```
Google Fonts import (in globals.css):  
`Quicksand:wght@500;600;700` · `Inter:wght@400;500;600` · `IBM+Plex+Mono:wght@400;500`

### Spacing Scale (8pt grid)
`space-1=4px` · `space-2=8px` · `space-3=16px` · `space-4=24px` · `space-5=32px` · `space-6=48px` · `space-7=64px` · `space-8=96px`

---

## Screen 1 — Official Landing Page (`/`)

### User Flow
1. User arrives at domain root → redirected to `/en` (current behaviour).
2. Hero section loads with brand narrative copy.
3. User can scroll through origin showcases and brewing guide.
4. CTAs link to `/en/products`.

### Component List
| Component | Description |
|---|---|
| `<HeroSection>` | Full-viewport dark (Espresso bg) section. Large Quicksand headline EN+TH. Cream subtitle. Terracotta primary CTA "Shop Now". Background: subtle coffee bean texture overlay at low opacity. |
| `<OriginShowcase>` | 3-column card grid (stacks to 1 col on mobile). Each card: origin line-art icon, name (Quicksand Bold), subtitle (Inter Muted), origin badge tag (colour-coded by region). |
| `<BrewingGuide>` | Horizontal scroll tabs (Drip / Syphon / Espresso / Moka Pot). Each tab: step description in TH+EN. Icon accent in Terracotta. |
| `<FeatureBanner>` | Full-width cream section. 3 icon+text columns: "Single Origin", "Roasted to Order", "Bilingual Support". |
| `<CTAStrip>` | Dark Espresso strip at bottom. Headline + "Browse the Catalog" button. |

### i18n Keys Required (add to `en.json` and `th.json`)
```
HomePage.heroTitle, HomePage.heroSubtitle, HomePage.shopNow,
HomePage.originsTitle, HomePage.brewingTitle,
HomePage.feature1, HomePage.feature2, HomePage.feature3,
HomePage.ctaTitle, HomePage.ctaButton
```

### Accessibility Pass
- Hero `<h1>` must include `aria-label` in Thai if Thai locale.
- Brewing tabs use `role="tablist"` / `role="tab"` / `aria-selected`.
- All CTAs have visible focus ring using `outline: 2px solid var(--color-terracotta)`.
- Contrast: Cream text on Espresso bg → ✅ passes WCAG AA (contrast ≈ 14:1).

---

## Screen 2 — Checkout with Delivery Address (`/checkout`)

### User Flow
1. User arrives from cart with items.
2. Left column: visual cart recap (product thumbnail + name + qty + price).
3. Right column, top: delivery address form.
4. Right column, bottom: PromptPay QR + slip upload.
5. "Use address from profile" toggle pre-fills form if user has a saved address.
6. On submit: address snapshot written to Order record.

### Component List
| Component | Description |
|---|---|
| `<CartRecap>` | Replaces text-only list. Each row: `<Image>` thumbnail (60×60px, rounded-lg), product name (Quicksand), qty badge, price (IBM Plex Mono Terracotta). |
| `<DeliveryForm>` | Fields: Street Address, City, State, Country, Zip/Postal Code, Phone. All required. TH+EN labels. Inline Zod validation errors below each field. |
| `<UseProfileToggle>` | Checkbox: "ใช้ที่อยู่จากโปรไฟล์ / Use address from profile". On check: fetches `/api/profile` and fills form fields client-side. |
| `<PaymentPanel>` | Existing QR + slip upload section (unchanged in structure, re-styled with design tokens). |

### i18n Keys Required
```
Checkout.deliveryAddress, Checkout.street, Checkout.city,
Checkout.state, Checkout.country, Checkout.zip, Checkout.phone,
Checkout.useProfileAddress
```

### Accessibility Pass
- All form fields: `<label htmlFor>` + `id` attributes. Never rely on placeholder as the label.
- Inline errors use `role="alert"` + `aria-live="polite"`.

---

## Screen 3 — Editable User Profile (`/profile`)

### User Flow
1. Authenticated user clicks profile icon in nav → `/en/profile`.
2. Sees form pre-filled with current data from session/API.
3. Edits name, phone, address fields → saves via PATCH `/api/profile`.
4. Avatar: clicks upload zone → file picker → uploads to `/api/profile/avatar` → Cloudinary `let-it-beans-avatars/`.
5. Success toast notification.

### Component List
| Component | Description |
|---|---|
| `<AvatarUpload>` | Circular avatar preview (80×80px). Dashed border upload ring. "Change photo" label. On select: preview updates immediately. Uploads on form submit. |
| `<ProfileForm>` | Fields: Name (text), Email (read-only, disabled), Phone (tel), Street, City, State, Country, Zip. All fields use Inter labels + Ink text. |
| `<SaveButton>` | Full-width Terracotta button on mobile, right-aligned on desktop. |
| `<SuccessToast>` | Slide-in toast (bottom-right), Cream bg, Espresso text, auto-dismiss 3s. |

### i18n Keys Required
```
Profile.title, Profile.name, Profile.email, Profile.phone,
Profile.address, Profile.street, Profile.city, Profile.state,
Profile.country, Profile.zip, Profile.saveChanges,
Profile.avatarAlt, Profile.changePhoto, Profile.saveSuccess
```

### Accessibility Pass
- Email field: `disabled` + `aria-disabled="true"` + `aria-describedby` explaining read-only.
- Upload zone: `role="button"` + keyboard-activatable with `Enter`.
- Toast: `role="status"` + `aria-live="polite"`.

---

## Screen 4 — User Dashboard & Order History (`/dashboard`)

### User Flow
1. Logged-in user navigates to `/en/dashboard`.
2. Page loads order list from `/api/orders` (own orders only).
3. Each order row shows status badge, date, total, and slip thumbnail.
4. Order rows are expandable to reveal item line details.

### Component List
| Component | Description |
|---|---|
| `<DashboardHeader>` | User avatar (if set), name greeting "สวัสดี, {name}" / "Hello, {name}", link to Profile. |
| `<OrderList>` | Table or card list. Each row: Order ID (truncated, IBM Plex Mono), Date, Total (Terracotta, Mono), Status Badge. |
| `<StatusBadge>` | Colour-coded pill: `pending_verification` = Sand+Muted; `confirmed` = Lavender; `shipped` = Coral; `cancelled` = red-50. |
| `<OrderExpandedRow>` | On click: expands to show OrderItems (name, qty, price) + slip thumbnail link. |

### i18n Keys Required
```
Dashboard.greeting, Dashboard.ordersTitle, Dashboard.noOrders,
Dashboard.orderId, Dashboard.date, Dashboard.total, Dashboard.status,
Dashboard.statusPending, Dashboard.statusConfirmed,
Dashboard.statusShipped, Dashboard.statusCancelled
```

### Accessibility Pass
- Expandable rows: `aria-expanded` + `aria-controls`.
- Status badges: text content is not just colour; always includes readable text label.

---

## Screen 5 — Admin CRM Dashboard (`/admin/customers`)

### User Flow
1. Admin navigates to `/en/admin/customers` (server renders with session role check).
2. Customer list table: avatar, name, email, phone, date joined, order count.
3. Click row → `/en/admin/customers/[id]` detail page.
4. Detail: full profile info + order history list with slip links + status update dropdowns.

### Component List
| Component | Description |
|---|---|
| `<CustomerTable>` | Sortable table. Columns: Avatar(32px circle), Name, Email, Phone, Joined, Orders. |
| `<CustomerDetailCard>` | Full profile view: avatar, name, email, phone, complete address. |
| `<AdminOrderList>` | Same as user dashboard `<OrderList>` but includes admin actions: status dropdown (select + update button per row). |

### i18n Keys Required
```
AdminCRM.title, AdminCRM.customerName, AdminCRM.email,
AdminCRM.phone, AdminCRM.joined, AdminCRM.orderCount,
AdminCRM.viewDetails, AdminCRM.updateStatus
```

### Accessibility Pass
- Table has `<caption>` describing the content.
- Status dropdowns: `aria-label="Update order status for order {id}"`.
- All links in table rows have descriptive `aria-label` (not just "View").

---

## Handoff Checklist to Engineer Agent
- [x] All 5 screens fully specified with component lists.
- [x] All i18n keys listed for both TH + EN locale files.
- [x] Accessibility flags addressed per `knowledge/ui-guidelines.md`.
- [x] Design tokens extracted from Figma Page 1 and documented above.
- [x] ADR-0010 constraints reflected in Screen 2 (address snapshot) and Screen 5 (admin auth).
