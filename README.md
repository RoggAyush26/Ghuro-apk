# Spokewise

A calm, full-viewport SaaS hero experience for the **Spokewise** automation platform, featuring atmospheric periwinkle-blue spring daylight, transparent cherry blossom branch photography, damped wind/parallax motion, interactive drifting petals, and keyboard-accessible navigation overlays.

## Setup

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Project Structure

- `src/components/Navbar.tsx` — Responsive top navigation with Spokewise brand mark, keyboard-accessible `Product`, `Resources`, and `Company` dropdowns, `Sign in`, and `Get started`.
- `src/components/Hero.tsx` — Full-viewport centered hero (`min-height: 100svh`) using `Fraunces` editorial display typography and `Plus Jakarta Sans` UI copy.
- `src/components/BlossomScene.tsx` — Layered sky backdrop and four transparent cherry blossom branch cutouts with subtle pointer-based parallax, organic wind sway, and procedural SVG fallbacks.
- `src/components/PetalSystem.tsx` — Optimized HTML5 `<canvas>` particle system for drifting notched cherry blossom petals with damped pointer curling, reduced mobile density, and automatic pause when the tab is hidden.
- `src/components/MobileMenu.tsx` — Accessible full-screen mobile navigation overlay with focus trapping, `Escape` support, and focus restoration.
- `src/components/DemoModal.tsx` — Accessible dialog for the interactive demo walkthrough presentation, clearly labeled client-side demo sign-in / trial forms, and destination panels for all navigation items.
- `src/components/SpokewiseLogo.tsx` — Custom geometric five-spoke emblem and wordmark.
- `src/data/navigation.ts` — Typed navigation items and destination panel content.

## Assets

Optimized local WebP assets are bundled from `src/assets/images/`:

- `sky_backdrop.webp` — Soft periwinkle-blue atmospheric spring sky backdrop.
- `branch_top_left.webp` — Transparent sakura branch cutout framing the upper-left corner.
- `branch_top_right.webp` — Transparent sakura branch cutout framing the upper-right corner.
- `branch_bottom_left.webp` — Transparent sakura twig cutout framing the lower-left corner.
- `branch_bottom_right.webp` — Transparent foreground sakura branch cutout framing the lower-right corner.

If any asset fails to load, `BlossomScene` gracefully falls back to a layered CSS sky gradient and procedural SVG blossom branches.

## Accessibility & Motion

- Respects `prefers-reduced-motion: reduce` (disables entrance timeline, wind sway, parallax, and continuous petal animation).
- Visible `:focus-visible` outlines across all interactive controls.
- Full keyboard navigation for dropdown menus (`ArrowDown`, `ArrowUp`, `Home`, `End`, `Escape`).
- Focus trapping and focus restoration on both `MobileMenu` and `DemoModal`.
- Decorative scenery and petal canvas use `pointer-events: none`, `user-select: none`, and `aria-hidden="true"`.
- Animation loops pause automatically when `document.hidden` is true.
