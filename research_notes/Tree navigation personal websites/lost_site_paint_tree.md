# Lost site: monochrome paint-blob tree with full-page ripple shader

## Which personal sites combine a monochrome ink or paint-splatter tree with a full-page water ripple or liquid shader?

### Takeaway
The best candidate is **natochi.cv**. It is a full-screen canvas showing an ink-bleed tree silhouette on dark paper. It is near-monochrome and has 4 clickable top-level branches: me, writing, updates, work with me. The updates branch holds short blog-style posts with photos. Its live code has no water-ripple or refraction shader. Either the ripple is a misremembered detail, or an earlier build had one; I could not check older builds because the Wayback Machine was unreachable. No site found has both an ink tree and a full-page ripple.

### Cited Findings
- **natochi.cv loads (HTTP 200).**
  - Title: "natochi (╬`益´)".
  - Meta description: "natochi: dropout in santiago de chile, looking for growth levers in startups, ventures and cool things."
  - The page body is a single `<canvas id="sheet" aria-label="natochi: me, writing, updates, work with me">`.
  - An HTML comment in Spanish says "the site is a tree: the source is in natochi-city/site/v20".
  - Source: [natochi.cv](https://natochi.cv/)
- **The site's own README** describes the homepage as "el árbol en silueta (v20 de natochi-city)", meaning "the silhouette tree, version 20". So the site has gone through many versions. — [natochi.cv/tree/README.md](https://natochi.cv/tree/README.md)
- **Bundle analysis of `/tree/src/main.js` (109 KB, minified, fetched 2026-12-02).**
  - It has one WebGL fragment shader. Its uniforms are named rough, thresh, edge, bleed, void, thin, pins, grain, inkGrain, mottle, specks, stray, leaf, lace, holes, holeScale, cap and leafEdge, with values such as `bleed:.5`, `thresh:.42`, `lace:.55` and `holes:.95`.
  - It also takes paper and ink colour uniforms. This describes an ink bleeding into paper, with mottled, lacy, holed leaf masses. That fits an "abstract, ink-like blob tree".
  - The strings "ripple", "water", "wave", "refract" and "distort" do not appear anywhere in the bundle.
  - Source: [natochi.cv/tree/src/main.js](https://natochi.cv/tree/src/main.js)
- **Colours in the CSS and JS:**
  - Paper: `#2a282c` (dark grey).
  - Ink: `#b8bbc3` (light grey).
  - `#ff0000` appears once, probably a debug value.
  - So the site is effectively black and white (inverted: light ink on dark paper).
  - Sources: [style.css](https://natochi.cv/tree/css/style.css), [main.js](https://natochi.cv/tree/src/main.js)
- **Branch content in main.js:**
  - Node names include "me", "writing", "updates", "work with me", "book a call", "work@natochi.cv", and dated update leaves (apr 20, apr 21, apr 22, apr 23, apr 28, may 10, jun 13, all 2026).
  - The updates are short casual posts with photos. For example: "dude the hack@latam landing turned out way too fire." and "i think i cooked, guys."
  - The "me" text ends "find me on x and linkedin".
  - Clicking a node opens or closes it (`isDir ? open/close`).
  - The code has pointermove and wheel handlers, plus photo hover states.
  - Source: [main.js](https://natochi.cv/tree/src/main.js)
- **A third-party recreation exists.** The GitHub repo TreeTreeDi/ink-tree-site is an "Ink-tree personal site (own procedural art, placeholder content)".
  - Its README credits natochi.cv as the inspiration, describing itself as a "study and recreation" that copies no code.
  - It describes a procedural tree in lavender ink on dark textured paper. Four branches expand into a bio, project updates, writing links and contact links, and clicking pans or zooms the camera.
  - Its shaders are paper, torn frame, ink strokes, canopy, halftone, text, tape and dust. None is a ripple.
  - It has no live URL.
  - This independently confirms what natochi.cv looks like and how it behaves.
  - Source: [github.com/TreeTreeDi/ink-tree-site](https://github.com/TreeTreeDi/ink-tree-site)

### Inferences
- **What matches the user's memory:**
  - Black and white: yes (dark grey and light grey).
  - Tree made of abstract ink blobs: yes (the ink-bleed shader with mottle, lace, holes and leaf masses).
  - 4 or more clickable branches that extend into options: yes (me, writing, updates, work with me, with sub-nodes).
  - Short blog messages and pictures: yes (dated updates with photos).
  - Contact and work: yes (work with me, book a call, an email address, social links).
  - Live and current around Nov 2026: yes (updates run to June 2026; fetched live in Dec 2026).
- **What does not match:** there is no full-page water-ripple or liquid shader in v20. The user may be remembering the paper grain and ink "bleed" moving or redrawing as a liquid effect, or an earlier version may have had a ripple. That second option is unverified.
- **Confidence that natochi.cv is the lost site: about 70%.** This is high for the tree, the branches, the content mix and the monochrome palette. The missing ripple is the main doubt.
- The recreation repo shows the design was notable enough for someone to study and clone it in 2026. That fits the user seeing it around that time.

### Gaps
- I could not see the rendered page. Playwright is not installed here, so the "paint blob" look comes from reading the shader parameters, not from a screenshot.
- The Wayback Machine CDX API returned "connection reset" (unreachable), so I could not check earlier natochi.cv versions for a ripple effect.
- The OG image (`/og-image.png`) returns 404.
- I could not confirm who the creator is beyond the site's own text: "natochi", a dropout based in Santiago de Chile, on x.com/natochi_ and linkedin.com/in/natochi. A web search for "natochi.cv" found no write-ups, so I found no gallery or press coverage.

## Which creative developers have published such a site, as shown in public galleries, GitHub repos, CodePen, Are.na, Reddit or Bluesky posts?

### Takeaway
Outside natochi.cv, the closest public sites are ink or fluid portfolios that have the liquid, cursor-reactive layer but no tree. A few ripple-shader portfolios have the ripple but no ink tree. None of them is a strong candidate for the lost site.

### Cited Findings
Each site below was confirmed to load (HTTP 200 and its title checked on 2026-12-02).

- **sushilraj.dev** (Sushil Raj; repo SushilRaj0177/sushilraj-portfolio)
  - The page floats on a WebGL ink fluid simulation that follows the cursor; clicks drop more ink.
  - Ink styles include 墨 sumi (black). Text inverts where the ink passes.
  - It has no tree and uses a scrolling layout.
  - Confidence it is the lost site: about 5%.
  - Sources: [repo](https://github.com/SushilRaj0177/sushilraj-portfolio), [site](https://sushilraj.dev)
- **meoki.vn** (Meoki; repo meokisama/portfolio)
  - A WebGL2 ink fluid simulation reacts to the cursor, styled like a Japanese book.
  - It is coloured (washi paper, vermilion accents), scrolls, and has no tree.
  - Confidence: under 5%.
  - Sources: [repo](https://github.com/meokisama/portfolio), [site](https://meoki.vn)
- **p0tt0r.duckdns.org** (Egor Shchetinin)
  - The repo describes the portfolio as "built around a living Rorschach ink blot — WebGL shader, lava-lamp physics".
  - It is an ink blob, not a tree.
  - Confidence: under 5%.
  - Source: [repo search result: p0tt0r/AboutMe_site](https://github.com/p0tt0r/AboutMe_site); the site loads with the title "Egor Shchetinin: web developer"
- **steph-portfolio-six.vercel.app** (repo iamthesaint/ripple-shader-portfolio)
  - "A personal portfolio using a custom shader ripple background responsive to cursor location and pressure."
  - It has the full-page ripple but no reported tree.
  - Confidence: under 5%.
  - Source: [repo](https://github.com/iamthesaint/ripple-shader-portfolio)
- **Non-portfolio ink demos:**
  - shuimo-liuyun-beta.vercel.app, "Ink Flow — Sumi-e on Water", a WebGL fluid simulation of ink on rice paper. Source: [airbate/shuimo-liuyun](https://github.com/airbate/shuimo-liuyun)
  - sumi.tengubyte.io, ink splats for React. Source: [tengubyte/sumi](https://github.com/tengubyte/sumi)
  - wfuxi66.github.io/portfolio, a Chinese ink-painting portfolio. Source: [wFuxi66/portfolio](https://github.com/wFuxi66/portfolio)
- **Gallery and article references:**
  - A Codrops case study of Yichen Xie's portfolio covers shader-based ink outlines. Source: [Codrops](https://tympanus.net/codrops/2026/10/06/yichen-xie-portfolio/)
  - A three.js forum post shows "CHROMA VIVA 004 — interactive ink sea". Source: [three.js forum](https://discourse.threejs.org/t/chroma-viva-004-an-interactive-ink-sea-with-three-js/95305)
  - Neither has a tree.

### Inferences
- A good way to test whether natochi.cv is the site: ask the user whether they remember the silhouette tree on dark grey paper and an "updates" branch of casual posts. If the ripple is the detail they are surest of, then sushilraj.dev or steph-portfolio give the liquid feel, but they lack the tree.

### Gaps
- The Bluesky public search API did not return JSON (blocked or refused), so I did not search it.
- I did not query Are.na, Reddit, awwwards, godly or siteinspire directly because of the tool-call budget.
- henry.codes loads (HTTP 200), but I did not look for stippled point-cloud alternatives in depth.
- The previously excluded sites (thinkingwithmoss.net, jzhao.xyz and the others listed in the assignment) were not rechecked.

## For each: URL, creator, what matches, and your confidence that it is the lost site

### Takeaway
natochi.cv is about 70% likely to be the lost site. Every other candidate is 5% or less.

### Cited Findings
| URL | Creator | Matches | Missing | Confidence |
|---|---|---|---|---|
| [natochi.cv](https://natochi.cv/) | natochi (Santiago de Chile) | monochrome, ink-bleed tree, 4 clickable branches (me / writing / updates / work with me), short posts, photos, contact | no ripple shader in the current v20 | ~70% |
| [TreeTreeDi/ink-tree-site](https://github.com/TreeTreeDi/ink-tree-site) | TreeTreeDi (a recreation of natochi.cv) | ink tree, 4 branches, dark paper | no live URL, lavender ink, no ripple | n/a (a copy, not the original) |
| [sushilraj.dev](https://sushilraj.dev) | Sushil Raj | cursor-reactive black ink fluid over the whole page | no tree | ~5% |
| [steph-portfolio-six.vercel.app](https://steph-portfolio-six.vercel.app) | iamthesaint | full-page cursor ripple shader | no tree | <5% |
| [p0tt0r.duckdns.org](https://p0tt0r.duckdns.org) | Egor Shchetinin | living ink-blot shader | no tree | <5% |
| [meoki.vn](https://meoki.vn) | Meoki | ink fluid behind the page | coloured, no tree | <5% |

### Inferences
- If the user confirms natochi.cv, aphesis can treat it as the reference for the "tree as navigation, drawn in ink" pattern. Its shader parameter set (bleed, mottle, lace, holes, grain) is a compact recipe for the look.

### Gaps
- Earlier natochi.cv versions (v1 to v19) could not be checked, so it is unknown whether any of them had a ripple.
