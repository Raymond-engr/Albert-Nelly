# Albert Nelly: instructions for AI assistants

You are working on the Showroom (public site) for Albert Nelly, a tech agency. Read this file first, then the doc for your task.

## Read first

`docs/SLOTS.md` explains what each part of the page is and what it may touch.

## Stack (do not change without saying so in your reply)

Next.js 16 (App Router, `src/`), React 19, TypeScript strict, Tailwind CSS v4, CSS Modules for slot-specific styles, Supabase (`@supabase/ssr`, `@supabase/supabase-js`). No animation library by default. Fonts through `next/font`.

## Where things live

- `/` is the site. Its parts are in `src/components/showroom/` and are wired together in `src/components/showroom/slots.ts`.
- Copy, prices and lists live in `src/data/`. Never hard-code them in a component.
- Registration logic is in `src/hooks/useRegistrationFlow.ts`. Saving goes through `src/lib/leads.ts` to `/api/leads` to Supabase.

## Golden rules

1. A slot is prop-less and self-contained. Never change the signature of a slot or of a shared hook.
2. Touch only what your task names. One patch, one purpose.
3. Be light: no new dependency unless the task needs it. Say so in your reply and in the patch description.
4. Text and buttons are real DOM text. Nothing essential lives only in 3D or in an image.
5. Every slot must survive `prefers-reduced-motion` and a 320 px wide phone (below 360 px the browser shows the 360 px layout scaled down: `FIT_SCREEN` in `src/app/layout.tsx`).
6. Never put secrets in `NEXT_PUBLIC_*` variables. `SUPABASE_SECRET_KEY` is server only.
7. Before you finish: `pnpm typecheck && pnpm lint && pnpm build` (or the npm equivalents) must pass.
8. Deliver changes as `.patch` files. See "Patches" below.

## Patches

- Base: the branch the human pushes to (currently `hero-design`, then merged to `staging` and `main`). Each patch must pass `git apply --check` on a clean checkout plus the earlier patches in your numbered list.
- One patch per change, so the human can take or skip each one. If one depends on another, say so and number them in order.
- Names: `NNNN-<short-kebab-description>.patch`, continuing from the last number in `docs/CHANGELOG-SWAPS.md`.
- Create them with `git diff --cached --binary --no-color > patches/NNNN-name.patch`. No formatting-only changes or unrelated edits. Include the lockfile only when dependencies change.
- Append one line per patch to `docs/CHANGELOG-SWAPS.md`: `date | patch name | slots | notes | deps added or removed`. This change goes inside the same patch.
- In your reply give, for each patch: its filename, a commit message, what changes visually, new dependencies (or "none"), anything the human must do after applying, and the apply command.

## Brand in one paragraph

White leads, green signs. Albert Green `#12B76A` is for fills and the brushstroke, never for white text on it. Deep green `#0A7D4A` for green text on white. Forest Night `#06281E` for body text and text on green or yellow buttons. One Sunbeam `#F7B733` button per screen at most. Sora for headings, Inter for body. Buttons say "Talk to us", never "Buy now". Prices are in naira and negotiable.
