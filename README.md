# Cybers

Website and online shop for cyber's atelier, a handmade ceramics studio run by Ata and Ekin. Every piece is one of a kind, so the shop is built around unique items rather than stock counts.

**Status:** in progress, live at https://cybers.studio

## How I built it

1. **Brief and spec:** I wrote a detailed spec (palette, type, pages, motion) with references from sites I liked and didn't like.
2. **Pipeline:** I fed the spec into my own Claude Code pipeline, where separate agents handle planning, development, QA and design critique.
3. **Taste:** A taste profile and rules drawn from my past work steered the design.
4. **Feedback rounds:** I reviewed the result on desktop, tablet and mobile and polished it round by round.

## What's in it

- Pastel, playful look with a seeded random color system that never flickers on load
- Hero with ceramic pieces rendered as ASCII through WebGL meshes
- Glitch/scramble text, custom cursor, mouse trail and smooth scrolling
- Shop with product pages, cart and a checkout flow using the iyzico payment form
- Events section for workshop announcements
- Admin panel at `admin.cybers.studio` (`/admin` in development): owners sign in with a mailed code; saving updates the site at once. Locally, put the allowed address in `.dev.vars` as `ADMIN_EMAILS` and read the code from `.wrangler/tmp/email/`
- Turkish only, prices in TL with VAT included

## Tech stack

|           |                                                 |
| --------- | ----------------------------------------------- |
| Framework | Next.js 16 (App Router), React 19               |
| Language  | TypeScript                                      |
| Styling   | Tailwind CSS 4                                  |
| Motion    | GSAP, Motion, Lenis                             |
| State     | Zustand                                         |
| Payments  | iyzico                                          |
| Hosting   | Cloudflare Workers (OpenNext), `npm run deploy` |
| Tooling   | Claude Code + my own agent pipeline             |

## Running it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm test        # Vitest
```

Pages are in `app/(site)/`, the admin panel in `app/admin/`, components in `components/`.
