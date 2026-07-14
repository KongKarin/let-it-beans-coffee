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

## Handoff format from Designer Agent to Engineer Agent
Since there is no human designer opening Figma files, the Designer Agent must describe UI as text/ASCII wireframes plus a component list the Engineer Agent can implement directly — not just a visual description.
