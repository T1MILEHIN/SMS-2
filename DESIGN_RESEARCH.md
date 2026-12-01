# Educator Portal Design Research

## Design direction

The portal should feel like a calm, trustworthy school operations environment rather than a dense general-purpose admin product. Its composition will use a strong primary action area, a restrained secondary information layer, and explicit workflow grouping. This direction follows evidence that visual hierarchy should guide attention through color and contrast, scale, and grouping rather than presenting all elements with equal emphasis.[1]

| Principle | Portal implementation decision |
|---|---|
| Hierarchy | Limit each dashboard view to one dominant action/insight, a small set of supporting metrics, and grouped operational panels. Use three type scales for display, section, and body text. |
| Rhythm | Use a consistent 4/8-point spacing rhythm, repeated card radii, aligned section headers, and predictable content density across roles. |
| Contrast | Reserve saturated primary and accent colors for decisions and state changes; surfaces remain calm and low-saturation. Text pairs must meet minimum contrast requirements. |
| Unity | Apply school brand colors as semantic roles—primary, accent, supporting, surface, outline, success, caution, and danger—rather than arbitrary page colors. |
| Emphasis | Use color plus icon, label, shape, and position for alerts, approvals, and chart states. Do not communicate critical state through color alone. |
| Charts | Prefer position, line, and bar length for quantitative comparison; keep decoration minimal; provide labeled summaries under every chart. |

## Palette policy

Schools select a base palette strategy in brand settings. Monochromatic mode uses tonal primary variations; analogous mode uses adjacent cool/warm supporting hues; complementary mode reserves the opposing hue for calls to action and attention; triadic and polyadic modes are restrained to charts and categorical data, never to large blocks of competing UI chrome. For every strategy, the portal retains semantic state colors and validates foreground/background contrast before applying a text treatment.

## Accessibility baseline

Normal text needs a contrast ratio of at least 4.5:1, and large text at least 3:1 under WCAG 2.2 Success Criterion 1.4.3.[2] The portal therefore uses labels, icons, boundaries, and text descriptions alongside color in charts, status pills, notifications, and approval states.

## Sources

[1] Nielsen Norman Group, [Visual Hierarchy in UX: Definition](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/). The source describes hierarchy through color/contrast, scale, and grouping, and recommends restraint in contrast and color use.

[2] W3C Web Accessibility Initiative, [Understanding Success Criterion 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
