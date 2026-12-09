# About Us — Stacking Luxury Showcase Plan

**Status:** Implemented in the About page. This document records the design source and implementation scope.

## Design source

- Superdesign project: `b5ae7fa1-3dfe-4c99-b7ea-f9108dfcb91a`
- Draft: `3a724fe0-7960-4724-b8e8-b8411c802f97`
- Draft title: **Maison d'Élégance | Stacking Luxury Showcase**
- Fetched version: **9**

The draft uses a cinematic full-screen hero, editorial image-and-story composition, a dark philosophy section, warm bronze accents, and four large collection panels that stack as the visitor scrolls. The motion combines reveal transitions, restrained hero parallax, and a small scale/tilt as later panels move over earlier ones.

## Existing About page

The rendered page is `about.html`. Its page-only presentation is in `about-page.css`; shared brand rules are in `brand-experience.css`; mobile editorial rules are in `mobile-editorial.css`. `collection-motion.js` already has an `about-page` branch for reveal effects and hero parallax, and `collection-motion.css` contains shared motion rules.

Current section order in `about.html`:

1. `.brand-hero`
2. `.about-welcome` with the existing FEALITY story, kitchen image, warranty badge, and professional/trusted/expert pillars
3. `.about-mv-section` with Mission, Vision, and Brand Promise
4. `.about-fact-section` with establishment, SS 304, collections, warranty, and assurance details
5. `.brand-collections` with Kitchen, Wardrobes, Bathroom Vanity, and Balcony links
6. `.brand-enquiry`, followed by the shared site footer

## Recommended implementation

### 1. Keep the site shell and real brand content

- Keep the existing site header, menu, search, footer, WhatsApp button, and their links unchanged.
- Keep FEALITY ITALY's real name, 2010 establishment date, SS 304 and warranty details, collection labels, and contact destinations.
- Do not copy the draft's fictional Maison name, 1924 date, Florence origin story, founder quotation/name, or other unsupported claims.
- Reuse the repository's current image assets and responsive sources instead of the draft's remote Unsplash images, Tailwind CDN, Iconify CDN, or externally imported fonts.

### 2. Refine the existing hero and heritage story

- Retain `.brand-hero` as a full-bleed image hero with a dark gradient, readable FEALITY heading, and a clear scroll cue.
- Keep `.about-welcome` as an editorial image/story split on desktop. Use a compact stacked arrangement on mobile, preserving the existing copy and warranty badge.
- Use restrained bronze accents for labels, fine rules, and small details. Continue using the site's bundled typefaces.

### 3. Give the philosophy and facts sections the draft's contrast

- Restyle `.about-mv-section` as a dark, atmospheric section with a subtle existing interior-photo background and a strong overlay.
- Present the existing Mission, Vision, and Brand Promise as three readable editorial pillars.
- Keep `.about-fact-section` as the contrasting facts/assurance band and preserve all current numbers and warranty wording.

### 4. Turn the four collection links into stacked showcase cards

- Restructure only the contents of `.brand-collections` in `about.html` into four semantic card wrappers, each containing the existing category link, image, heading, description, and accessible name.
- Use the current category assets: Kitchen `assets/images/kitchen-photos/web/5-960.webp`, Wardrobes `assets/wardrobes/web/6-960.webp`, Vanity `assets/vanity/web/5-960.webp`, and Balcony `assets/Balcony/Hero%20Section%203.png`.
- On desktop, make the outer showcase wrappers sticky, near viewport height, with a small stagger in their sticky offsets. As each new card arrives, scale and tilt the previous card slightly and lower its opacity enough to reveal depth while keeping its content legible.
- Keep the category link as the full-card action. Preserve the existing target pages and lazy image loading.
- On mobile, keep a natural vertical scroll with full-width imagery, modest card height, and reduced overlap so the stack never traps touch scrolling or causes horizontal overflow.

### 5. Implement motion without disturbing other pages

- Add the stacking calculation only inside the existing `document.body.classList.contains('about-page')` path in `collection-motion.js`; do not change the home or collection-page branches.
- Use a passive scroll listener and one `requestAnimationFrame` queue. Read card positions once per frame, clamp each card's progress, and update transforms/opacity on the outer stacking wrappers only.
- Keep reveal transitions on inner content so reveal transforms cannot overwrite the stack transform.
- Respect `prefers-reduced-motion`: show all cards in normal document flow with no parallax, scale, tilt, or sticky stacking enhancement.
- Put visual rules in `about-page.css`, scoped under `body.about-page`. Avoid global styles and broad selectors in `collection-motion.css` unless a page-only rule cannot express the behavior.

## File map

| File | Planned work |
| --- | --- |
| `about.html` | Wrap the four collection links in semantic stacking wrappers; preserve brand copy, existing image assets, site shell, and navigation targets. |
| `about-page.css` | Add About-only dark philosophy styling and desktop stacking cards, with a normal-flow mobile and reduced-motion fallback. |
| `collection-motion.js` | Extend only the About page branch with frame-throttled card scale/tilt and reduced-motion/mobile fallback. |

No other pages, shared navigation, footer, global typography, form behavior, or catalogue links should change.

## Build sequence

1. Preserve the current About page as the baseline and confirm all collection assets and links.
2. Add the semantic wrappers around the four existing collection cards.
3. Apply the desktop stack and responsive mobile fallback in `about-page.css`.
4. Add the About-only scroll calculation to `collection-motion.js`, composing it on wrapper elements rather than reveal elements.
5. Check desktop, tablet, and phone layouts; confirm no horizontal overflow, clipped card text, broken links, or sticky overlap with the fixed header.
6. Verify keyboard focus, image alt text, contrast over photos, and the reduced-motion layout.
7. Review the Git diff to confirm only the three planned About-specific files changed.

## Acceptance criteria

- The page keeps FEALITY ITALY identity, copy, images, contact paths, header, and footer.
- Four linked collection panels form a restrained vertical stacking showcase on desktop.
- Mobile remains vertically scrollable and does not require horizontal swiping.
- Scroll animation is frame-throttled, bounded, and disabled for reduced-motion preferences.
- No unrelated page or shared layout behavior changes.
