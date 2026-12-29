# Swap changelog

One line per patch: `date | patch | slots | source | deps added`.

2026-11-19 | 0002-motion-modes-and-dev-override | Stage (main: /, /three, /four) | new: src/lib/motion.ts, useMotionMode | none
2026-11-19 | 0003-variant-two-motion-modes | Stage (two) | uses src/lib/motion.ts from 0002 | none
2026-11-19 | 0004-variant-three-motion-modes | Stage (three) | uses src/lib/motion.ts from 0002 | none
2026-11-19 | 0005-variant-three-drop-width-rule | Stage (three) | none | none

2026-11-19 | 0006-variant-one-motion-modes | Stage (one) | uses src/lib/motion.ts from 0002 | none
2026-11-20 | 0006-variant-three-referral-phone-chat | Referral (three) | new: PhoneChat, PhoneGL (reuses three-r128, useMotionMode) | none
2026-11-21 | 0006-variant-two-work-gallery-and-compare | Work (two) | new: src/data/gallery.ts, WorkFrames/WorkGallery/WorkViewer/WorkCompare/WorkPic in src/variants/two, public/work/placeholder | none
2026-11-21 | 0006-promote-three-stage-into-main | Stage (main) | new: src/components/showroom/StageGL.tsx, scenes.ts, three-r128.d.ts, public/models/ | StageArt.tsx removed
2026-11-21 | 0007-services-walks-wire-dev-shapes | Services (main), SceneSection | uses 0006 | none
2026-11-21 | 0008-swap-hero-from-four | Hero (main) | uses 0006 | none
2026-11-22 | 0009-main-referral-phone-chat | Referral (main) | new: src/components/showroom/PhoneChat.tsx, PhoneGL.tsx, PhoneChat.module.css (copied from three; reuse three-r128 and useMotionMode); band in three's design; copy: "Refer someone" title and "commission" wording | none
2026-11-22 | 0010-main-referral-steps-flow | Referral (main) | steps flow from variant one (stroke and nodes from 768px; numbered cards below; lights on scroll and dims back); needs 0009 | none

2026-11-23 | 0011-main-work-from-two | Work (main) | new: WorkFrames, WorkGallery, WorkViewer, WorkCompare, WorkPic in src/components/showroom (copied from two; reuse data/gallery.ts, copy.work.ui and public/work/placeholder from 0006); third placeholder added to Design and Development in data/work.ts; Preview button moved inside the browser frame | none

2026-11-23 | 0011-theme-and-motion-env | root layout, globals, Stage (main) | new: src/lib/theme.ts, NEXT_PUBLIC_THEME; NEXT_PUBLIC_MOTION_MODE now also pins in production | none


2026-12-20 | 0001-seo-root-page | root page (/) metadata, JSON-LD, robots, sitemap | new: src/lib/seo.ts, src/app/robots.ts, src/app/sitemap.ts, public/og-image.png (placeholder) | none

2026-12-20 | 0002-global-not-found-page | global 404 (src/app/not-found.tsx) | copy.notFound added to src/data/copy.ts; reuses ShowroomProviders, RegistrationPanel, OpenButton, buttonClass | none

2026-12-20 | 0003-privacy-policy-page | /privacy-policy (moved from /privacy), footer link | new: src/data/legal.ts; /privacy 308-redirects to /privacy-policy in next.config.ts | none

2026-12-20 | 0004-remove-running-costs-from-main | Schools (main) | removed src/components/showroom/RunningCosts.tsx; added copy.schools.mainLead; control room + data/packages.ts running costs untouched | none

2026-12-20 | 0005-main-work-above-schools | page order, Nav (main), Work scene | new: optional `sectionOrder` prop on Showroom, `mainSectionOrder` in slots.ts, `site.mainNav`; Work scene sch -> shp (dim) | none

2026-12-20 | 0012-web-mobile-app-development-and-selected-works | copy (data/copy.ts, data/services.ts, control-room demo data), heading "Selected works." | new: supabase/migrations/20261220090000_rename_web_mobile_app_development.sql | none

2026-12-20 | 0013-services-four-items-fixed-order | Services (main) | needs 0012; order fixed in code: Web and Mobile App Development, UI/UX Design, Graphics Design, Art and Painting; School Websites no longer listed in What we do | none

2026-12-20 | 0014-stage-veil-and-services-3d | Stage (main), SceneSection, StageGL | new: src/lib/gltf.ts (one shared GLTFLoader for Stage and Services), ServicesGL.tsx, serviceArt.ts (Art and Painting easel); SceneSection gets optional `veil`; Shared gets `veil`; needs 0013; no visible change until 0015 | none

2026-12-20 | 0015-services-row-assemble-scatter | Services (main) + Services.module.css | needs 0014; four cards in one row (2x2 tablet, stacked phone); each card's 3D assembles and scatters with scroll; the Stage veils its fixed object while the row is on screen | none

2026-12-20 | 0016-services-art-ad-lettering | serviceArt.ts (Art and Painting easel) | needs 0015; the canvas now shows "AD" in a green brushstroke instead of a wave | none

2026-12-20 | 0017-work-horizontal-scroller | Work (main), Stage, StageGL | new: HScroller.tsx + HScroller.module.css; every Selected works tab is one row that scrolls sideways once the cards no longer fit (3 in view on desktop, 2 on tablet, 1 plus a sliver on a phone; arrows from 600 px, a progress line, mouse drag, Full mode edge scale and fade); the row's progress turns the dimmed 3D object a little (Shared gets `wpT`, `wp`; scenes.ts gets WP_EVENT); the Paintings and Photography wall is now a row instead of columns; new copy.work.ui keys scrollPrev, scrollNext, rowLabel | none

2026-12-21 | 0018-highlights | Join slot (main), new Highlights section, Control Room | new: Highlights.tsx, HighlightViewer.tsx, JoinAndHighlights.tsx (main's Join slot is now Join then Highlights; Highlights is not a slot and renders nothing until the control room has one published), HighlightsScreen.tsx, /api/control-room/highlights routes, migration 20261221090000_create_highlights.sql; HScroller gains `size="free"` and `gap`; `images.qualities` [75, 90, 100]; Selected work's 3D nudge now only applies while that section is active; new copy.highlights | none (run the migration once)

2026-12-20 | 0006-contact-details-and-socials | site.ts, Footer, Join, seo.ts, legal.ts, EmailLayout, .env.example | new: SocialIcons.tsx, SocialLinks.tsx; site.socials | none

2026-12-20 | 0007-brand-logo-and-favicon | Nav, Footer, 404, emails, favicon, OG, JSON-LD logo | new: src/components/shared/Logo.tsx, --logo token, icon.svg/favicon.ico/apple-icon.png, public/logo.png, email-logo.png, og-image.png | none

2026-12-20 | 0008-readable-brand-header | Nav, Footer, 404, emails | Brand component in Logo.tsx; email-logo.png replaced by email-mark.png | none

2026-12-20 | 0018-hero-scroll-feel | Hero (main) + Hero.module.css | the pinned screen now sits right under the Nav from the start (no 64px nudge on the first scroll); the hero track is about half as tall (430svh to 265svh on desktop, 360svh to 230svh on phones) so each slide change takes about half the scrolling; progress and the four dots are measured from the pin line | none

2026-12-20 | 0019-services-no-sideways-overflow | Services (main) + Services.module.css | on phones the What we do 3D canvas (40px wider than its row each side) stuck out past the screen and Chrome on Android widened and shifted the whole page; the section now clips sideways (overflow-x: clip), nothing visible is cut | none

2026-12-20 | 0020-hero-phone-board-position | Stage (main) + Stage.module.css | on phones, slide 1 puts the 3D board high with its lower part behind the headline (as in variant three), anchored to the same bottom edge as the text so it follows on tall phones; the 30% dim on slide 1 is gone once the 3D is showing (the flat poster fallback keeps it so the headline stays readable) | none

2026-12-21 | 0021-hero-blueprint-frame | Hero (main) + Hero.module.css, Stage.module.css, globals.css (:root tokens) | slide 2 blueprint now follows the prototype: 480px text column, ruler 17px left of the text, a dashed divider with the right cell open (no box), the 3D board centred in that cell and sized to fit (0.85 / 1.1 / 1.3 by width); on phones the frame starts under the Nav and closes around the board, and the caption-area box that cut through the board is hidden; shared tokens --hero-left, --hero-col, --hero-split | none

2026-12-22 | 0022-services-slower-join-and-scatter | Services (main) + ServicesGL.tsx | the What we do pieces now take about 15% of the screen height of scrolling to fly in (was about 9%), the same on laptops and phones, and the scatter now starts as a card begins to slide under the Nav (it used to start after the card was hidden); the card stagger, the fade, Still and reduced motion are unchanged | none

2026-12-22 | 0023-schools-desktop-card-inset | Schools (main) + Schools.module.css | from 1200px the three package cards sit 24px in from each side of the section (38px from 1296px) and their own side padding goes from 24px to 16px, so no line that fits on one line today wraps; phones and tablets are unchanged | none

2026-12-26 | 0024-remove-variants | routes /one to /four, src/variants, public/variants, data/one.ts | none (main unchanged) | none

2026-12-26 | 0025-remove-variant-leftovers | data, nav, .env.example, package.json | needs 0024; site.mainNav renamed to nav, schools.mainLead to lead | removed: three

2026-12-26 | 0026-docs-single-site | CLAUDE.md, README, SLOTS, Control Room handover | needs 0024; removed SWAP_INTO_MAIN, CONVERT_PROTOTYPE, docs/variants; patch rules now in CLAUDE.md | none
2026-12-28 | 0027-about-drop-small | about | copy only | none
2026-12-28 | 0028-fit-small-phones-and-tablets | all | under 360px shows the 360 layout; upright 700-860px shows the 640 layout; minimum width now 320 | none
2026-12-28 | 0029-hero-stack-buttons | hero | phones and upright tablets | none
2026-12-28 | 0030-stage-fit-art-to-screen | stage, hero | needs 0029; phone layout only; all three motion modes | none
2026-12-28 | 0031-stage-sharper-big-screens | stage | Full only; Spark 10 and desktop unchanged | none
