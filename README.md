# Dark Skies Creative

![Dark Skies Creative website shown on a desktop monitor, laptop, tablet and phone](media/dark-skies-creative-responsive-screenshot.png)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflarepages&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=for-the-badge&logo=cloudflareworkers&logoColor=white)

**Live site:** https://darkskiescreative.co.uk

Dark Skies Creative is my web design and branding studio. The website features a generated starfield with occasional shooting stars, layered SVG mountain silhouettes, gradient skies that morph from night through dusk to dawn, and a portfolio you navigate as a constellation of glowing stars. The home page is a single scrolling page with six sections: an Eryri photograph intro, a hero, services, a work constellation, about, contact, resources and a footer. Three further resource articles and a custom 404 page complete the site. Hosted on Cloudflare Pages with a serverless Worker for the contact form, it is coded in HTML, CSS and vanilla JavaScript and designed to be fast, accessible and responsive. No frameworks or build steps are used, and the site is tested for accessibility, performance and cross-browser behaviour.


## Contents

- [Overview](#overview)
- [Planning and design](#planning-and-design)
- [Features](#features)
- [Tools used](#tools-used)
- [Architecture and design decisions](#architecture-and-design-decisions)
- [Repository structure](#repository-structure)
- [Local development](#local-development)
- [Deployment](#deployment)
- [Testing and quality assurance](#testing-and-quality-assurance)
- [Accessibility](#accessibility)
- [Performance](#performance)
- [Page by page walkthrough](#page-by-page-walkthrough)
- [Acknowledgements](#acknowledgements)


## Overview

Dark Skies Creative designs and builds websites and visual identities for small businesses and creatives.

The home page is a single scrolling page with six sections: an Eryri photograph intro, a hero, services, a work constellation, about, contact, resources and a footer. Three further resource articles and a custom 404 page complete the site.

## Planning and design

The site was wireframed section by section before build, and the mountain silhouettes were hand-drawn in Figma as inline SVG paths to be reused across the hero, footer, articles and 404 page. The constellation layout was also designed in Figma.

![Landing Hero Wireframe 1](media/landing-hero-1-wireframes.png)

![Landing Hero Wireframe 2](media/landing-hero-2-wireframes.png)

![Services Wireframe](media/services-wireframes.png)

![Work Wireframe](media/work-wireframes.png)

![Work Detail Wireframe](media/work-detail-wireframes.png)

![About Wireframe](media/about-wireframes.png)

![Contact Footer Wireframe](media/contact-footer-wireframes.png)

![resources Wireframe](media/resources-wireframes.png)

![404 Wireframe](media/404-wireframes.png)


Colour Palettes:

![Night colour palette with six swatches, from near-black blue to pale blue-white, including a gold accent](media/palette-night.png)

![Dusk colour palette with six swatches, from deep indigo through purple and orange to a cream and lilac highlight](media/palette-dusk.png)

![Dawn colour palette with six swatches, from periwinkle blue through pink and orange to a deep coral rose](media/palette-dawn.png)

*The night, dusk and dawn palettes. Some gradient experiments were conducted in Adobe Photoshop before finalising the CSS custom properties.*

Figma:

![Mountain silhouette paths under construction in Figma](media/mountain-silhouette-construction.png)

*The near mountain silhouette being constructed as vector paths in Figma to extract the SVG paths. Useful resources for the SVG rabbit hole: [SVG Path Editor](https://yqnn.github.io/svg-path-editor/) & [Path Editor](https://patheditor.dev/) & amazing SVG tutorials by [Josh W Comeau](https://www.joshwcomeau.com/svg/friendly-introduction-to-svg/)* 

## Features

### Eryri intro and return visits

On a first visit the page opens on a full-screen night photograph of Eryri with a prompt at the bottom centre: “Tap anywhere to begin”. The whole photograph is the button, so the affordance is visible without covering the centre of the image. Tapping fades the photograph out while the hero titles arrive.

Clicking begin records the time in `localStorage`. For five hours after that, return visits skip the photograph entirely and go straight to the hero titles. The five-hour window and the `localStorage` choice were deliberate: closing the tab (or the phone discarding it overnight) should not bring the intro back, but a visit on a later day should see it again. A small inline script in the document head applies the same check before first paint, so returning visitors never see a flash of the photograph.

The intro only applies to bare-domain and `#home` landings. Section landings such as `/#contact` bypass the intro completely and settle directly onto their section, unlocked, with the navigation visible. This matters in practice: if a tab is restored the next day with the URL still on `/#contact`, the old behaviour could strand the page at that section with the scroll lock held and the begin prompt off-screen at the top. Restricting the intro to home landings removed that whole class of stuck-tab failures.

While the intro runs, scrolling is locked so the reveal sequence cannot be jumped. The lock is lifted by timer once the titles have arrived, and a `pageshow` recovery handler settles the state if the browser froze the page mid-intro and its timers never fire on restore (see Testing).

### Three-sky theme: night, dusk, dawn

A fixed circular toggle in the bottom-left corner of the viewport cycles through three skies: night, dusk and dawn. It fades in with the intro titles rather than sitting over the Eryri photograph. The icon always shows the sky it will switch to next (sunset at night, sun at dusk, moon at dawn), and hovering or focusing it shows a tooltip naming all three skies with the current one highlighted.

Every colour on the site is a CSS custom property, and the sky colours are registered with `@property` so they can be transitioned. Switching sky therefore morphs the whole palette over 0.8 seconds instead of snapping. The choice is remembered in `localStorage` and restored before first paint, so there is no flash of the wrong sky.

- **Night** is the default: near-black blue sky, pale star colour, gold accent.
- **Dusk** keeps night-time contrast levels but shifts the gradient to sunset colours (deep indigo to purple to a warm orange low band) while stars still show at the top.
- **Dawn** is the light mode. The same sunset gradient is lifted, text colours become dark, and the accent becomes a deep coral rose (`#8a3049`) chosen to sit comfortably against the pink mid-band of the dawn gradient while keeping AA contrast on the cream panels where most accent text sits (measured ratios are in the Accessibility section). Dawn is intentionally not white: the sky stays a dusky blue to pink to orange gradient, and the mountain silhouettes remain dark slopes against it.

![Theme toggle tooltip with Night highlighted](media/theme-toggle-night.png)

![Theme toggle tooltip with Dusk highlighted](media/theme-toggle-dusk.png)

![Theme toggle tooltip with Dawn highlighted](media/theme-toggle-dawn.png)

*The theme toggle and its tooltip in each sky state. The icon shows the next sky, not the current one.*

### Hero transitions and starfield

The hero has two states. Part one shows the studio name and a headline over mountain silhouettes. Scrolling down (or swiping up on touch) at the top of the page runs a transition: the silhouettes slide away, the sky gradient deepens, a second starfield layer rises, and the second hero message arrives with the navigation bar. Scrolling up at the top reverses it. Both of these gestures are carefully gated to the top of the page, so ordinary reading or scrolling inside a section never triggers them.

Behind everything is a generated starfield: small twinkling stars in the upper sky, with a second, lower layer revealed after the transition. Occasionally a small shooting star falls from the upper right, travelling down and to the left at roughly 30 to 36 degrees, like meteors from a single radiant. They are rare (every 8 to 28 seconds, sometimes skipped entirely), faint (peak opacity below full), short (70 to 110 pixels), and never appear when the tab is hidden or when the visitor prefers reduced motion.

On desktop-width fine-pointer devices the page also uses mandatory vertical scroll snap, so sections settle at their headings. On phones, tablets and coarse pointers snap is disabled entirely: stacked mobile sections are taller than the viewport, and mandatory snap there traps the reader at each heading instead of letting them read.

![Hero in the night sky](media/hero-night.png)

![Hero in the dusk sky](media/hero-dusk.png)

![Hero in the dawn sky](media/hero-dawn.png)

*The hero in night, dusk and dawn. The content and silhouettes stay the same while the palette animates between skies.*

### Services

Four services (websites, branding, ongoing help, exploration) are listed in a translucent panel with gold index numbers. The panel style, a translucent background with a slight backdrop blur and no border, is reused behind the About text, the Contact details and the resource articles, because muted text directly on the moving sky gradient washes out at dusk and dawn. Section headings themselves were tried with the same backing and then removed again: bare headings looked cleaner, and the body text is what needed the help.

### Work constellation

The portfolio is presented as a constellation: each project is a glowing star, connected to the others by dotted lines, like the charts this site is named after. Hovering, focusing, or (on touch) tapping a star opens a preview card with a screenshot, a short description and a “View details” action. The preview is clamped back inside the viewport on short windows so no text is ever cut off below the fold, and it is kept usable on small screens with edge-aware alignment.

“View details” opens a modal dialog with the project screenshot in a simple monitor frame, the full case-study text, a list of services, and a link to the live site. The dialog is a native `<dialog>` element: Escape closes it, clicking the backdrop closes it, the page behind it is frozen while it is open, and keyboard users can open it from a star by pressing Enter. Four projects are currently shown: a journalist portfolio, a music community platform in active development, an e-commerce concept storefront, and an interactive music game.

![Work constellation at night with the Peter Ward project preview open](media/work-constellation-preview-night.png)

*The work constellation at night, with the featured star selected and its preview card open.*

### About

![About section at night with the photo preview open over the name](media/about-photo-preview-night.png)

*The About section with the photo preview open. The preview is anchored to the viewport on small screens.*

### Contact form

The contact section has a short explanation, a direct email link, and a form (name, email, message). The form submits without leaving the page: it runs a Cloudflare Turnstile challenge (compact, interaction-only, executed on submit), posts to a standalone Worker, and shows inline success or error text. A hidden honeypot field quietly drops bot submissions that fill it in.

The Worker validates lengths and email format, verifies the Turnstile token server-side (failing closed on any error, and checking the returned action and hostname allow-list), then sends the enquiry by email with the visitor’s address as the reply-to. Provider secrets live only in Cloudflare’s secret store and locally in an ignored `.dev.vars` file; nothing sensitive is committed.

![Contact form at night showing the fallback error message with the entered details preserved](media/contact-form-error-night.png)

*If a submission cannot be verified or sent, the form keeps the visitor’s entered details and falls back to inviting them to email directly, rather than failing silently or losing their message text.*

![Contact form success confirmation reading Thank you, your message is on its way](media/contact-form-success-night.png)

*On success the form confirms receipt in place, so the visitor knows their message has been received, and the fields reset for any follow-up.*

### Resources and articles

Three long-form guides sit behind resource cards on the home page:

- **Social media builds attention. A website builds trust.** Why owning a website still matters in the age of feeds, algorithms and AI-generated content.
- **What happens after your website goes live?** Hosting and domain renewals, keeping content updated, and ongoing support without compulsory subscriptions. (This replaced an earlier article about website pricing, which was scrapped.)
- **WordPress or custom-built: which do you need?** An honest comparison of the two approaches, including managed-plan subscription pitfalls and when a custom build earns its cost.

The articles share the home page’s sky, navigation and theme toggle, with the gradient deepened to match the Resources section they are reached from.

![Resource article in dawn mode showing the opening sections on a translucent panel](media/article-dawn.png)

*A resource article in dawn mode, on the translucent panel that backs long-form text.*

### Custom 404 page

Unknown URLs serve a custom 404: the numbers drawn as a dotted constellation, a short message, and a Return to Home button over the mountain silhouette. The page is locked to exactly one viewport height so the silhouette always sits at the bottom, with the constellation shrinking on short windows rather than pushing content down.

![404 page at night with a constellation drawn 404 and a Return to Home button over the mountain silhouette](media/404-night.png)

![404 page at dusk with the same constellation layout over a purple and orange sky](media/404-dusk.png)

*The 404 page at night (above) and dusk (below).*

### Responsive behaviour

Below 720px the navigation stacks its brand over its links, layouts single-column, and section spacing tightens. Below 600px the constellation and dialog get smaller-screen treatments. Scroll snap and hover-only behaviours are switched off for coarse pointers, and touch targets and previews are adjusted accordingly (the About preview and project previews are both tap-driven rather than hover-driven on touch).

## Tools used

- **Visual Studio Code:** editing the code, with the Live Server extension
  for local preview during development.
- **Figma:** visual design work including the SVG mountain silhouettes and the constellation layout.
- **Moqups:** wireframing each section before build. 
- **Microsoft Word:** copywriting and editing.
- **Adobe Photoshop:** photo editing, design work and export to WebP.

## Deployment

Deployment is manual and in two separate parts: the static site goes to
Cloudflare Pages by direct upload, and the contact-form Worker deploys
separately. There is no build step and nothing deploys on push. Two routes
are documented below: Option A deploys from the command line (recommended,
and the route used for every deploy so far), and Option B deploys through
the Cloudflare dashboard by manual upload. Whichever route you use, deploy
the Worker first (only when `worker/` has changed), then the site.

### One-time setup

- **Tooling:** Node.js 22 (the version CI uses) and Wrangler. There is no
  `package.json`, so Wrangler is used as a global install:

      wrangler --version
      npm install -g wrangler   # only if the command above fails

- **Cloudflare login:** run `wrangler login`, then confirm the account
  with `wrangler whoami`. The account must own the
  `darkskiescreative.co.uk` zone, the Pages project and the Worker.
- **Pages project:** already exists as `dark-skies-creative`. On a fresh
  account, create it once with:

      wrangler pages project create dark-skies-creative --production-branch main

- **Custom domains:** `darkskiescreative.co.uk` and `www` are attached to
  the Pages project as proxied CNAMEs (already configured; on a fresh
  account, add them in the dashboard under Pages →
  `dark-skies-creative` → Custom domains).
- **Worker secret:** `TURNSTILE_SECRET_KEY` must exist in Cloudflare's
  secret store (see step 1). It is set once and only changed on rotation.

### Option A: CLI deployment (recommended)

Commands run from the repository root in PowerShell; POSIX equivalents are
noted where they differ.

#### 1. Deploy the contact Worker (skip if `worker/` is unchanged)

    wrangler deploy --config worker/wrangler.jsonc

This creates or updates the `dark-skies-contact` Worker from
`worker/src/index.js`, with its routes, the `EMAIL` send binding (allowed
sender `hello@darkskiescreative.co.uk`) and the `TO_ADDRESS` /
`TURNSTILE_HOSTNAMES` variables taken from `worker/wrangler.jsonc`. The
Worker is routed on both `darkskiescreative.co.uk/api/contact` and
`www.darkskiescreative.co.uk/api/contact`, so the relative form action
works whichever host the visitor arrived on.

If the secret is missing, or when rotating it:

    wrangler secret put TURNSTILE_SECRET_KEY --config worker/wrangler.jsonc

Paste the secret at the prompt (setting a secret also deploys a new
Worker version immediately). The secret lives only in Cloudflare's secret
store and locally in an ignored `.dev.vars` file. Never commit it or put
it in `wrangler.jsonc`. Without it the Worker returns
`500 Email is not configured yet` and the form fails closed.

#### 2. Deploy the static site to Pages

1. **Run the local checks:** JavaScript syntax check, HTML validation,
   and `node scripts/check-assets.mjs` (local-only tooling; see
   Operational notes below).
2. **Make a staging copy** of only the files that go live:
   `index.html`, `404.html`, `assets/` and `resources/`. This keeps
   `.git`, `media/`, `worker/` and the local tooling out of the upload:

       $staging = "$env:TEMP\dark-skies-creative-staging"
       Remove-Item -Recurse -Force $staging -ErrorAction SilentlyContinue
       New-Item -ItemType Directory -Force $staging | Out-Null
       Copy-Item -Recurse -Force index.html, 404.html, assets, resources $staging
       Get-ChildItem -Recurse -File $staging   # sanity-check the list

   On macOS/Linux the equivalent is `cp -R index.html 404.html assets
   resources /tmp/dark-skies-creative-staging/`.
3. **(Optional) Preview first:** deploy to a preview branch and check it
   at `https://preview.dark-skies-creative.pages.dev` before going live:

       wrangler pages deploy $staging --project-name dark-skies-creative --branch preview

4. **Deploy to production.** `--branch main` must match the production
   branch; any other value deploys a preview only and leaves the live
   site unchanged:

       wrangler pages deploy $staging --project-name dark-skies-creative --branch main

5. **Verify live:** open https://darkskiescreative.co.uk in a private tab
   (see Operational notes below), check the home page, one article and an
   unknown URL (the 404 page), and, if the Worker changed, submit a test
   enquiry through the contact form.

### Option B: Manual deployment (Cloudflare dashboard)

Use this route when Wrangler is unavailable. It deploys the same files;
only the transport differs.

#### Static site (Pages, by upload)

1. **Make the staging folder** containing only `index.html`, `404.html`,
   `assets/` and `resources/`. Either copy those four items by hand in
   File Explorer or Finder, or reuse the copy commands in Option A,
   step 2. Nothing else from the repository belongs in the upload.
2. **In the Cloudflare dashboard**, go to Workers & Pages, open the
   `dark-skies-creative` project, and choose Deployments, then
   Create deployment (Upload assets).
3. **Upload the staging folder contents.** Drag the folder (or a zip of
   its contents, with `index.html` at the zip root, not nested inside
   another folder) into the upload area, name the deployment, and deploy.
4. **Wait for completion**, then verify exactly as in Option A, step 2,
   item 5: home page, one article, an unknown URL for the 404 page, in a
   private tab.

#### Contact Worker (dashboard code editor, fallback only)

Prefer Option A, step 1 for the Worker: the dashboard editor deploys code
only, while routes, bindings and variables live in dashboard settings
rather than in `worker/wrangler.jsonc`, so a by-hand dashboard deploy can
silently lose configuration. If the CLI is genuinely unavailable:

1. Workers & Pages, open `dark-skies-contact`, choose Edit code, replace
   the editor contents with `worker/src/index.js`, and click Deploy.
2. In the Worker settings, confirm both routes exist
   (`darkskiescreative.co.uk/api/contact` and
   `www.darkskiescreative.co.uk/api/contact`), the `EMAIL` send binding
   with allowed sender `hello@darkskiescreative.co.uk`, the variables
   `TO_ADDRESS` and `TURNSTILE_HOSTNAMES`, and the secret
   `TURNSTILE_SECRET_KEY`.
3. Submit a test enquiry through the contact form on the live site.

### Operational notes and rollback

- **Cache:** Pages serves assets with `Cache-Control: public, max-age=14400`.
  After a deploy, test in a private tab or hard-refresh until the cache
  expires, or you may be looking at the previous build.
- **Local tooling stays local:** `scripts/`, `.github/` and
  `.htmlvalidate.js` are git-ignored and also listed in `.assetsignore`, so
  they are neither committed nor uploaded. The staging copy above is a
  second line of defence.
- **Rollback:** Pages keeps earlier deployments (list them with
  `wrangler pages deployment list --project-name dark-skies-creative`).
  Promote the previous deployment in the dashboard, or redeploy the
  previous staging copy with the Option A, step 2, item 4 command, so keep
  the previous staging directory until the new build is verified. Roll
  back the Worker by redeploying the previous `worker/` code with the
  Option A, step 1 command.
- **Form errors:** `Email is not configured yet` means the
  `TURNSTILE_SECRET_KEY` secret is missing (Option A, step 1).
  `Verification failed`
  means the secret does not match the Turnstile site key, or the hostname
  is not in `TURNSTILE_HOSTNAMES` in `worker/wrangler.jsonc`.

## Testing and quality assurance

Validation performed during development:

- **W3C Markup Validation (Nu HTML Checker):** all five pages checked by
  uploading the local files (the validator’s own fetcher is blocked by the
  site’s bot protection, returning 403, so files were uploaded directly).
  Final result: no errors or warnings; only informational notes about
  trailing slashes on void elements. Two real issues were found and fixed on
  the home page: an `aria-label` on a plain `div` (prohibited), and an empty
  dialog heading that is filled by JavaScript at runtime.
- **W3C CSS Validation:** the stylesheet validates as CSS level 3 with no
  errors, including `@property`, `:has()` and `svh`/`dvh` units.
- **Lighthouse (December 2026, live site):** Accessibility scored 100 on
  every page tested, desktop and mobile. Performance scored 97 on desktop
  and 74 on mobile for the home page, where the Eryri intro photograph is
  the largest paint under mobile throttling; the article and 404 pages,
  which load no photograph, scored 99 to 100 on mobile and 100 on desktop.
  SEO scored 100 on the home page and articles, and 91 on the 404 page,
  which intentionally carries no meta description. Best Practices scored
  100 when the identical files were audited locally in earlier
  development audits, but sits at 81 on every live page (see Lighthouse
  results below). Earlier audit findings that were acted on: the Eryri
  photo became a responsive WebP with `fetchpriority="high"` discovered
  during HTML parsing instead of via CSS; Google Fonts moved from a CSS
  `@import` chain to `preconnect` plus `<link>`; hidden preview and
  screenshot images below the fold lazy-load; and a mislabelled begin
  button (`aria-label` not matching its visible text) was corrected.
- **Manual browser testing:** desktop and phone viewports in Chromium,
  checking the intro (first and return visits), all three skies, scroll
  snap behaviour, project previews and dialog (mouse, touch and keyboard),
  the About photo preview by tap, hover and focus, the contact form
  end-to-end (a real enquiry arrived by email), and the 404 page at several
  window heights.

### Lighthouse results (live site, December 2026)

Runs against the deployed site at https://darkskiescreative.co.uk:

| Page | Device | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- | --- |
| Home | Desktop | 97 | 100 | 81 | 100 |
| Home | Mobile | 74 | 100 | 81 | 100 |
| Article: What happens after your website goes live? | Desktop | 100 | 100 | 81 | 100 |
| Article: What happens after your website goes live? | Mobile | 99 | 100 | 81 | 100 |
| 404 | Desktop | 100 | 100 | 81 | 91 |
| 404 | Mobile | 99 | 100 | 81 | 91 |

![Lighthouse scores for the home page on desktop: Performance 97, Accessibility 100, Best Practices 81, SEO 100](media/lighthouse-desktop.png)

![Lighthouse scores for the home page on mobile: Performance 74, Accessibility 100, Best Practices 81, SEO 100](media/lighthouse-mobile.png)

![Lighthouse scores for a resource article on desktop: Performance 100, Accessibility 100, Best Practices 81, SEO 100](media/lighthouse-desktop-resources.png)

![Lighthouse scores for a resource article on mobile: Performance 99, Accessibility 100, Best Practices 81, SEO 100](media/lighthouse-mobile-resources.png)

![Lighthouse scores for the 404 page on desktop: Performance 100, Accessibility 100, Best Practices 81, SEO 91](media/lighthouse-desktop-404.png)

![Lighthouse scores for the 404 page on mobile: Performance 99, Accessibility 100, Best Practices 81, SEO 91](media/lighthouse-mobile-404.png)

*Home page first (desktop, then mobile), then the article, then the 404 page.*

Two patterns in these results are worth noting:

- **Best Practices at 81 everywhere on the live site is a Cloudflare
  platform effect, not a page-code issue.** The identical files scored 100
  when audited locally, and the live score is exactly 81 on the home page,
  the articles and the 404 page alike, three pages with almost nothing in
  common beyond the host, the stylesheet and the edge. That uniformity
  points at the Cloudflare layer in front of the site (edge-injected assets
  and headers) rather than the markup, so it is documented here instead of
  chased in the code. It does not affect visitors.
- **The 404 page SEO score of 91** reflects its intentionally minimal
  metadata.

## Accessibility

- **Colour contrast per theme.** All text colours are chosen against the
  sky bands and panel colours they actually sit on. Dawn’s accent
  (`#8a3049`) was selected empirically: at least 4.5:1 on the cream panels
  and translucent panels where accent text sits (measured 4.6:1 to 7.4:1),
  at least 3:1 on every bare sky band for borders, outlines and icons, and
  7.6:1 for cream text on accent-filled hover states. Small accent text
  sitting directly on a bare sky band is the known compromise (roughly
  3.3:1 to 3.9:1): brighter corals that look better in isolation fail AA
  there, and the darkest shades stop reading as coral at all.
- **Keyboard operation.** Project stars are real buttons reachable in tab
  order; focus or Enter opens previews/dialog, Escape closes them, and
  focus-visible outlines use the accent colour in every theme.
- **Screen readers.** Landmarks and labelled sections throughout; the
  dialog is labelled by its title; the theme toggle exposes an expanded
  state and its tooltip is hidden from assistive technology duplication;
  the About name button reports `aria-expanded` honestly as the preview
  opens and closes; decorative imagery is `aria-hidden`.
- **Reduced motion.** Twinkling, shooting stars, smooth morphs and
  transitions are disabled or made instant under
  `prefers-reduced-motion`, and the photo cycle does not advance.
- **Selection behaviour.** Body text remains selectable everywhere. Only
  the navbar labels opt out of text selection (standard for app-like
  chrome), preventing accidental highlight-dragging on controls.

## Performance

- **Hero image:** the Eryri photograph went from a 545KB JPEG discovered
  through CSS to responsive WebP (189KB desktop, 43KB phone) loaded as a
  real `<img>` with `srcset`, `sizes` and `fetchpriority="high"`.
- **Project screenshots:** converted from roughly 3.9MB of PNGs to about
  240KB of WebP in total.
- **Fonts:** `preconnect` plus a stylesheet `<link>` replaced a serial
  CSS `@import` chain (HTML to CSS to font CSS to font files).
- **Lazy loading:** below-the-fold screenshots and the About preview
  photos load lazily; the preview forces eager loading when opened so
  Safari cannot strand it empty. The intro photo is the one deliberate
  exception, since it is the first paint.
- **No runtime weight:** no frameworks, no build output, six small vanilla
  scripts. The largest transfer on a first visit is the hero photograph.

## Page by page walkthrough

### Home

![Complete home page at night compressed into a single tall view, from hero through services, work, about, contact and resources to the footer](media/home-full-page-night.png)

*The complete home page at night in a single compressed view.*

- **Hero (two states):** studio name and headline over animated mountains
  and stars, transitioning on scroll to the strapline and call-to-action
  buttons (“See the Work”, “Start a Project”) with the navigation appearing.
- **Services:** websites, branding, ongoing help billed by the hour with no
  compulsory subscriptions, and an exploration row inviting a conversation
  by email, video call, phone or coffee in Chester or North Wales.
- **Work:** the constellation described above, with four projects and a
  modal case-study dialog per project.
- **About:** generated line map of the coast, studio story, and the hidden
  photo preview on the founder’s name.
- **Contact:** explanation, direct email link, and the Turnstile-protected
  form posting to the Worker acknowledging success or failure inline. Honeypot field silently drops bot submissions.
- **Resources:** cards linking to the three articles below.
- **Footer:** mountain silhouette running into the near-slope colour, with
  brand, email, GitHub and section links.


### 404

A constellation-drawn “404”, a short message, and a return-home button,
locked to one viewport height so the silhouette always anchors the bottom.

## Acknowledgements

- Typeface: Inter by Rasmus Andersson, via Google Fonts.
- SVG tutorials: Josh W Comeau’s [Friendly Introduction to SVG](https://www.joshwcomeau.com/svg/friendly-introduction-to-svg/).




