# UI Guidelines

## Language
- Every screen must render correctly in both Thai and English.
- Never hardcode user-facing strings — route them through the i18n library defined in `tech-stack.md`.
- New UI copy should be added to both locale files in the same commit, even if the English string is a placeholder translation.

## Accessibility (baseline, not exhaustive)
- Minimum text/background contrast: follow WCAG AA.
- Every interactive element (button, link, form field) needs a visible label or `aria-label`.
- Forms must show inline error messages, not just color changes.

## Visual consistency
- One design system: consistent spacing scale, one primary button style, one card style for products.
- Mobile-first: this store is a personal e-commerce site, most customers will browse on phones.

## Image Layout & Component Guidelines (แนวทางการจัดการและจัดวางรูปภาพ)
To maintain a premium, high-performance visual experience (Premium UX/UI), follow these standards for all image components:

1. **Cumulative Layout Shift (CLS) Prevention / Aspect Ratio (ป้องกันการขยับของหน้าจอ)**
   - Always define explicit aspect ratios for image containers (e.g., `aspect-ratio: 1/1` for products, `aspect-ratio: 16/9` for banners) to reserve space before loading.
   - Use absolute sizes (`w-16 h-16`, `width={64} height={64}`) for thumbnails instead of auto sizes.

2. **Object Fitting & Alignment (การจัดขนาดภาพ)**
   - Use `object-fit: cover` to avoid stretching/distorting product images.
   - Use `object-position: center` as default, or configure container alignments for hero banners.

3. **Disable Accidental Dragging & Text Selection (ป้องกันการลากรูปกวนใจ)**
   - To make components feel like native application buttons, disable selection and dragging on all decorative and catalog images:
     ```css
     .img-no-select {
       user-select: none;
       -webkit-user-drag: none;
     }
     ```

## Handoff format from Designer Agent to Engineer Agent
Since there is no human designer opening Figma files, the Designer Agent must describe UI as text/ASCII wireframes plus a component list the Engineer Agent can implement directly — not just a visual description.
