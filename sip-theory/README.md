# SIP THEORY — Every sip, a different world

Interactive beverage site: a full-screen flavour carousel with six flavour worlds, plus a menu, a drink customizer, a shopping bag and a demo checkout.

Stack: Next.js 15 (static export), React 19, TypeScript, Tailwind CSS, GSAP (Draggable, ScrollTrigger), Lenis.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static site in ./out
```

## Where things live

- `lib/data.ts`: flavours, colours, particle layout, animation timings, menu, options and demo prices. This is the one place to edit content.
- `lib/store.tsx`: active flavour, hero product, customizer and bag state. The bag is saved in localStorage.
- `components/Hero.tsx`: carousel. Each change runs one master GSAP timeline and a lock stops transitions from overlapping. Supports drag/swipe, arrows, ← → keys, thumbnails and menu deep links.
- `components/Art.tsx`: original SVG cup and 18 ingredient illustrations.
- `components/Shop.tsx`: nav, menu, customizer and bag. `components/Sections.tsx`: ingredient editorial, story, newsletter, footer.

## Using real renders (e.g. from Higgsfield)

Higgsfield MCP was not connected when this was built, so every cup and ingredient is drawn in SVG; no images were generated. To use photographic renders instead, drop transparent PNG/WebP files in `public/` and swap the `<Cup>` / `<Ingredient>` usages for `<img>` tags pointing at those files. The layout, depth layers and animation code work the same either way.

## Notes

All prices, the checkout and the newsletter are demos. No payments, orders or emails are processed. SIP THEORY is a fictional brand.
