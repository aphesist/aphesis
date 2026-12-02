# Tree navigation personal websites: creative-coding and technique-driven sources

Research date: 2026-12-02. Method: web search (standard and extended), GitHub repository search via `gh api search/repositories`, curl of each live URL (HTTP status and HTML/JS inspection), WebFetch of GitHub READMEs. Codrops (tympanus.net) returned HTTP 403 to WebFetch, so Codrops roundup issues could not be read directly. The GitHub REST API refused per-repo metadata (`repos/{owner}/{repo}`) for this session, but search worked. So creation and commit dates mostly come from search results (`pushed_at`) and README text.

## Which creative developers' portfolios use growing tree/branch navigation, and how is it built?

### Takeaway
No well-known creative-developer or generative-artist portfolio with a clickable, growing tree menu turned up in search. The verified live examples are small, recent, independent GitHub Pages portfolios, several pushed in Sept to Nov 2026. The best fit for "4+ branches, each extending on click to reveal its own options" is **JachymD's "Portfolio Map"**: four top-level circles, each growing SVG "threads" to child nodes when clicked. **Electro-Dig's "Portfolio Tree"** (a canvas tree whose branches grow over time) is the strongest procedurally drawn tree. None is an ink or watercolour painted tree.

### Cited Findings

**Strong candidates (verified live: HTTP 200, behaviour confirmed from source or README)**

1. **JachymD: "Portfolio — Selected work" / "interactive portfolio map"**
   - Live: https://jachymd.github.io/PortfolioPrototype/ (HTTP 200, title "Portfolio — Selected work", meta "An exploratory portfolio across architecture, digital media and photography.") Repo: [github.com/jachymd/PortfolioPrototype](https://github.com/jachymd/PortfolioPrototype)
   - Creator: an independent architect and digital-media artist (handle JachymD). Projects come from ArtStation and jdarchitecture.myportfolio.com, and the README says they were imported on 23 September 2026. The repo has 3 commits. — [GitHub README](https://github.com/jachymd/PortfolioPrototype)
   - Navigation: `app.js` defines exactly **4 top-level branches**: Architecture (3 children), Digital Media (5 children), Photography (4 children) and Sketches. The children open on to individual projects (path depth 3). The page copy reads "Open a circle. Follow the growing threads." and "Catch a circle. Drag to rearrange. Click to explore." The README says clicking circles opens branches, clicking the parent again folds a branch away, hovering shows a "Preview Screen", and Tab and Enter/Space work for keyboard users. — [live app.js](https://jachymd.github.io/PortfolioPrototype/app.js), [GitHub](https://github.com/jachymd/PortfolioPrototype), [search snippet](https://github.com/jachymd/PortfolioPrototype)
   - Tech: vanilla JS. Connections are drawn into an `<svg class="threads">` layer, and circles are draggable nodes. It has zoom controls and a "Pause motion" button. No build step.
   - Visual: colour-coded circles (orange, blue, violet) linked by threads. It reads as a mind-map or graph, not a botanical tree.

2. **Electro-Dig: "Portfolio Tree"**
   - Live: https://electro-dig.github.io/portfolio-tree/ (HTTP 200; tree view at `?mode=tree`). Repo: [github.com/Electro-Dig/portfolio-tree](https://github.com/Electro-Dig/portfolio-tree). Tagline (Chinese and English): "Grow your projects into a tree you can pan, zoom and open."
   - Creator: GitHub account Electro-Dig. No personal name is given. The repo has 3 commits. — [GitHub](https://github.com/Electro-Dig/portfolio-tree)
   - Navigation and visual: there are two layouts. In *tree* mode the trunk is time (newer work higher up), big branches are fields that sprout in the month they started and thicken as works are added, sub-branches are themes, works hang at the twig ends, and events appear as fruit. In *growth map* mode, fields grow outward from a central ring along a hand-drawn timeline. A "flowing watch" mode grows the whole map while the camera follows it. Clicking a work opens media. — [GitHub README](https://github.com/Electro-Dig/portfolio-tree)
   - Tech: static HTML/JS. Drawing and growth animation live in `map.js` and `tree.js`, rendered to layered `<canvas>` elements (the HTML references "canvas.layer"). It has pan and zoom, and URL parameters such as `?mode=tree`, `?at=60` and `?wall`. — [live page source](https://electro-dig.github.io/portfolio-tree/), [GitHub](https://github.com/Electro-Dig/portfolio-tree)
   - Caveat: it is a tool or template ("your projects") as well as the author's own portfolio. Branches grow procedurally over time rather than opening as a menu, although works are clickable.

3. **Masum Ahmed Eesa: three.js tree portfolio**
   - Live: https://masumahmedeesa.github.io (HTTP 200, title "Masum Ahmed", meta "Portfolio of Masum Ahmed Eesa"). Repo: masumahmedeesa/masumahmedeesa.github.io. The repo description reads: "An extraordinary interactive portfolio built with Three.js, React, and GSAP, featuring a dynamic tree-shaped experience where every branch and leaf represents my journey, skills, projects, research, and professional story." It was last pushed **2026-11-01**. — [GitHub search result (repo description)](https://github.com/masumahmedeesa/masumahmedeesa.github.io)
   - The bundle (`/assets/index-ahZ2zBL5.js`, 25 KB) holds section labels Who Am I, Skills, Research, Projects, Professional Journey, Education, Experiences and Contact (8 sections), plus `branchPosition` and `growing` identifiers. This is consistent with 8 branches, one per section. The click-to-expand behaviour was not confirmed visually. — [live bundle](https://masumahmedeesa.github.io/assets/index-ahZ2zBL5.js)
   - **Flag for the Nov 2026 lost site**: last activity on 1 Nov 2026, a 3D tree, branches per section.

4. **Ömer Faruk Oktay: "Bento-Tree Portfolio"**
   - Live: https://omerfarukoktay112-max.github.io/bento-tree-portfolio/ (HTTP 200, title "Ömer Faruk Oktay — Game & Mobile App Developer"). Repo: [github.com/omerfarukoktay112-max/bento-tree-portfolio](https://github.com/omerfarukoktay112-max/bento-tree-portfolio)
   - Visual and technique: a dark, glassy page. A central profile card is the root, and wavy SVG Bezier branches connect it to project, skill and contact cards on either side. Branch paths are computed live from DOM coordinates and drawn on load. It is built with React, Vite and Tailwind, and has Web Audio sound effects and case-study modals. — [GitHub](https://github.com/omerfarukoktay112-max/bento-tree-portfolio)
   - The bundle uses `pathLength`, `stroke-dasharray` and `stroke-dashoffset`, the classic SVG stroke-drawing technique. — [live bundle](https://omerfarukoktay112-max.github.io/bento-tree-portfolio/assets/index-BxEo9EVs.js)
   - Caveat: the branches draw on load. They do not expand per click (close analogue).

5. **Anthony Hu: "Still Growing — A Personal Journey"**
   - Live: https://anthonyhu05.github.io/still-growing-portfolio/ (HTTP 200). Repo description: "A tree-inspired personal portfolio: Roots, Trunk, Branches, and Toward the Light." It was last pushed 2026-10-04. — [GitHub search result](https://github.com/AnthonyHu05/still-growing-portfolio)
   - There are 4 sections (01 Roots, 02 Trunk, 03 Branches, 04 Toward the Light) shown on an SVG tree figure ("Fig. 01 Rooted below. Reaching beyond."). `app.js` (7 KB) uses SVG elements and `requestAnimationFrame`. — [live page](https://anthonyhu05.github.io/still-growing-portfolio/)
   - Caveat: this is a scroll or anchor narrative built on a tree metaphor, not a branching menu that expands (close analogue). It is a recent piece (Oct 2026).

**Weaker or close analogues**

- **Hechen Liu (hliu23.github.io)**: the repo description says "Portfolio page that mimics a tree, with branches, trunk, roots, and all". The live site (HTTP 200, "Projects | Hechen Liu") uses GSAP plus ScrollTrigger and shows a plain Projects / Experiences / About nav. The tree is decorative or scroll-driven. It was last pushed in Jan 2023. — [GitHub search result](https://github.com/hliu23/hliu23.github.io), [live](https://hliu23.github.io)
- **Anthony Fu (antfu.me)**: a well-known developer site where "faint generative branches frame the text". This is a procedural canvas branch-growth background, decorative only and not navigation. — [Colorlib roundup](https://colorlib.com/wp/developer-portfolios/)
- **Muhammad112233-creator "Portfolio-Template-28"**: a sci-fi HUD portfolio template with "node-tree navigation" (vanilla JS), pushed 2026-10-15. It is a template, not a personal site, and was only checked for HTTP 200. — [GitHub search result](https://github.com/Muhammad112233-creator/Portfolio-Template-28)
- **MichaelKS123/SkillTree**: a platform with expandable branches per domain (Frontend, Backend and so on) and leaves for skills. It is a platform or template, and no live URL was found. — [GitHub search result](https://github.com/MichaelKS123/SKillTree)
- **cloudyhat/Cloudytree**: a 3D environment with animated trees and falling leaves. Branches are not confirmed as navigation, and no live URL was checked. — [GitHub search result](https://github.com/cloudyhat/Cloudytree)
- **Lumitree (lumitree.art)**: a collaborative generative-art tree where each planted branch becomes a micro-world. It is not a personal portfolio, and the creator is not named on the homepage. — [lumitree.art](https://lumitree.art), [Lumitree blog](https://lumitree.art/blog/best-generative-art-websites)
- **mochkai/mochkai-portfolio issue #27**: an "RPG skill tree" with branches growing from a root node (dated 2026-11-27). It is a proposal, not shipped. — [GitHub issue](https://github.com/mochkai/mochkai-portfolio/issues/27)
- **etceter4.com (4444J99)**: a personal art portfolio using p5.js with a parent/child "page tree" router. The README describes the page-tree structure, not visible growing branches. — [GitHub](https://github.com/4444J99/generative-multimedia-spatial-environment)

### Inferences
- The likeliest match for a site "seen on X in Nov 2026" among the verified results is masumahmedeesa.github.io (three.js tree, pushed 1 Nov 2026). Next are JachymD's map (Sept 2026, exactly 4 branches) and Anthony Hu's "Still Growing" (Oct 2026). None can be tied to an X post.
- The common build techniques are: (a) SVG paths with `stroke-dasharray`/`stroke-dashoffset` driven by `getTotalLength`/`pathLength` (Bento-Tree, the JachymD threads); (b) layered canvas with procedural branch geometry (Electro-Dig); (c) three.js plus GSAP (Masum).
- No painted, ink or watercolour branch navigation turned up in this scope. Stroke-drawing SVG is the nearest technique.

### Gaps
- Visual click behaviour on the masumahmedeesa and anthonyhu05 sites was not rendered (no browser). The claims rest on bundle strings and repo descriptions.
- Repo creation dates could not be confirmed (the GitHub API repo endpoint was blocked). Dates are `pushed_at` from search or README text.
- No famous creative-developer or generative-artist portfolio (Awwwards or FWA calibre) with a clickable growing-tree menu was found. Absence from search does not prove none exists.

## Are there case studies or write-ups describing tree-navigation personal sites?

### Takeaway
No Codrops article or "how I built my portfolio as a tree" write-up was found. The relevant technique write-ups cover tree generation (procedural 3D trees in three.js on Codrops, L-system trees on personal blogs) rather than tree menus.

### Cited Findings
- Codrops "Fractals to Forests: Creating Realistic 3D Trees with Three.js" (Jan 2025) covers procedural branch and leaf geometry generation. It is a technique resource, not navigation. — [Codrops](https://tympanus.net/codrops/2025/01/27/fractals-to-forests-creating-realistic-3d-trees-with-three-js/)
- Codrops's navigation tag lists many menu demos, but none of the visible entries are tree-themed. — [Codrops navigation tag](https://tympanus.net/codrops/tag/navigation/)
- Jacky Zhao's "dappled light" post describes adding an L-system-generated tree to his personal site (jzhao.xyz) for atmosphere. It is decorative, not navigation. — [jzhao.xyz](https://jzhao.xyz/posts/dappled-light)
- Justin Poliachik's "Generative Trees (p5js)" covers a p5.js recursive tree technique. — [justinpoliachik.com](https://justinpoliachik.com/posts/2021-09-13-generativetrees01/)
- GSAP forum threads describe growing a tree branch with leaves (draw in a design tool, then scale or fade it in) and growing a tree using mask paths plus DrawSVG over each branch. — [GreenSock forum](https://greensock.com/forums/topic/19688-animation-grow-tree-branch-with-leaves/), [GSAP forum](https://gsap.com/community/forums/topic/24944-animation-tree-growing-out-of-ground/)
- Codrops Inspirational Websites Roundups exist up to at least #65 per search ([#65](https://tympanus.net/codrops/?p=80431), [#64](https://tympanus.net/codrops/?p=80074)), but the pages returned 403 and their dates could not be read.

### Inferences
- The tree-menu pattern seems to circulate mainly as small personal projects on GitHub Pages and X, not as editorial case studies.

### Gaps
- **Codrops Oct and Nov 2026 roundups could not be checked** (403 on tympanus.net, and search did not surface dated 2026 issues). This is the most important gap for the lost Nov 2026 site. The report writer should flag it for manual checking in a browser.
- X/Twitter posts could not be searched (search returned no x.com results).

## Are there GitHub repos / CodePen / OpenProcessing demos of tree menus that link to live personal sites?

### Takeaway
GitHub is the productive source. All five strong candidates above were found through GitHub search and have live GitHub Pages sites. The CodePen results are generic growing-tree animations or file-tree sidebars that do not link to personal sites.

### Cited Findings
- GitHub repos with live personal sites: jachymd/PortfolioPrototype, Electro-Dig/portfolio-tree, masumahmedeesa/masumahmedeesa.github.io, omerfarukoktay112-max/bento-tree-portfolio, AnthonyHu05/still-growing-portfolio (all live URLs returned HTTP 200 on 2026-12-02). — see links above
- 21st.dev "Branching Tree Nav" component: a sidebar tree with continuous dynamic SVG branch lines, animated collapse and spring hover effects. It is a component, not a personal site. — [21st.dev](https://21st.dev/@arunachalam/components/branching-tree-nav.md)
- CodePen growing-tree demos (decorative, no live personal site): VivienLN (canvas, staged branch growth), paolacip "Simple growing tree svg animation", SanderMoolin "Tree Growing Animation", shivani0805 (SVG roots growing). — [VivienLN](https://codepen.io/VivienLN/pen/KdVmqL), [paolacip](https://codepen.io/paolacip/pen/EMoKVe), [SanderMoolin](https://codepen.io/SanderMoolin/pen/dVMGvy), [shivani0805](https://codepen.io/shivani0805/pen/EaVjoVX)
- L-system tooling that could drive such a menu: anvaka/lsystem (live web editor). — [GitHub](https://github.com/anvaka/lsystem)

### Inferences
- GitHub search filtered by description terms such as "portfolio tree branches" or "tree navigation portfolio", and sorted by recent pushes, surfaced the newest relevant sites. Repeating it with variants ("mind map portfolio", "branch menu", "skill tree portfolio") would probably find more.

### Gaps
- OpenProcessing and the three.js forum showcase were not searched within the tool budget.
- CodePen pens were not opened individually, so their contents rest on search snippets.

## Widened scope: which high-craft personal sites are built around tree, garden or growth metaphors, and which other experimental whole-person sites stand out?

(Added after the brief was widened twice. First: whole-person personal sites with several of contact, about, notes/blog, work and photos, not just portfolios. Second: priority to carefully made sites with tree, garden, plant or growth metaphors, ranked by craft. Rough GitHub demos rank low. Every URL below returned HTTP 200 on 2026-12-02 by curl unless noted. Descriptions come from fetched pages or page source.)

### Takeaway
The best-crafted nature-metaphor personal sites are "digital gardens" from well-known indie-web figures. **Maggie Appleton** (illustrated garden with Seedling / Budding / Evergreen growth stages) and **Jacky Zhao** (a "hypertext garden" with a procedural L-system tree and a dappled-light shader, Aug 2026) lead. **Henry Desroches** (henry.codes, a garden of "seeds and saplings") follows. All are whole-person sites (about, notes, work, links), but their navigation is ordinary menus, not a drawn tree. No Awwwards/godly-calibre personal site with a literal growing-tree menu was found. The GitHub tree demos in the first section are cruder than these.

### Cited Findings

**Ranked: nature, garden and growth metaphor personal sites (craft first)**

1. **Maggie Appleton: maggieappleton.com** (designer, anthropologist, illustrator)
   - The homepage meta reads "Maggie Appleton's digital garden of visual essays, notes, and patterns about programming, design, anthropology, and software." Homepage markup is full of growth vocabulary (budding x26, evergreen x16, seedling x7, "leaf" x38). — [maggieappleton.com](https://maggieappleton.com/)
   - The /garden page reads "A collection of essays, notes, talks, podcasts, and half-baked explorations I'm always tending to". It has filters for growth stage (Seedling, Budding, Evergreen), topic and type. Content types are Essays, Notes (many illustrated), Patterns, Smidgeons, Talks, Podcasts, Now updates, and Library/Antilibrary. The site also has About, Now and Colophon pages, and contact is via social links. — [maggieappleton.com/garden](https://maggieappleton.com/garden)
   - She also wrote the standard history of the digital-garden idea. — [garden-history](https://maggieappleton.com/garden-history)
   - Why it ranks first: it is a whole-person site with hand-drawn illustration as its identity, and the growth metaphor is built into the content model (each note has a maturity stage).

2. **Jacky Zhao: jzhao.xyz**
   - "Welcome! I'm Jacky. This is my little hypertext garden on the Internet — make yourself at home!" The about copy invites visitors into "the many winding paths throughout this garden". The homepage lists recent notes dated Oct 2026 and "See 754 more". — [jzhao.xyz](https://jzhao.xyz/)
   - "Dappled light" (post dated 2 Aug 2026) describes the site's new procedural canopy. A probabilistic **L-system** tree follows da Vinci's area-conservation rule and golden-angle (~137.5°) phyllotaxis. It is rendered through fragment shaders (Perlin noise, Bayer dithering, pixelated low-res canvas, warm golden fringe), with wind that reacts to the cursor and depth parallax. It replaced his earlier open-sourced "sunlit" effect. — [jzhao.xyz/posts/dappled-light](https://jzhao.xyz/posts/dappled-light)
   - Why it ranks high: the most technically considered generative tree on any personal site found. It is atmosphere rather than navigation, but the garden metaphor runs through the whole site. It is a recent (2026) redesign.

3. **Henry Desroches: henry.codes** ("Henry From Online", creative web developer, Denver)
   - The meta reads "The personal site & portfolio of creative web developer Henry (from Online)". The nav is Home / Garden / Articles ("Polished, complete guides and essays") / Notes ("The tending of seeds and saplings of ideas") / Micro / Temporal. The header shows a live readout of current music, temperature, GPS coordinates and local time. The text reads: "this version of my website represents my first attempt at growing a digital garden — a place for rough drafts… for seedlings of ideas to be tended and stand tall". Version label: "ver. ss25". — [henry.codes](https://henry.codes/) (page source)

4. **Cassie Evans: cassie.codes** (creative developer, SVG and animation specialist)
   - The homepage source has a full-viewport fixed `.flowers` layer driven by a **three.js** scene (`import * as THREE from 'https://esm.sh/three@0.170.0'`) that uses images from `cassie.codes/flowers…`. It is a generative flower background. — [cassie.codes](https://cassie.codes/) (page source)
   - Caveat: the flower behaviour was not seen rendered, and the site's sections were not inventoried.

5. **Andy Matuschak: notes.andymatuschak.org** ("evergreen notes")
   - Title "About these notes". The markup uses "evergreen" and "grow" vocabulary. Notes are densely linked and grow over time. It is a working-notes garden rather than a full personal site. — [notes.andymatuschak.org](https://notes.andymatuschak.org/) (a web search summary of digital-garden sources also named it alongside Gwern.net and Maggie Appleton as standard garden examples; no single page was attributed)

6. **Tom Critchlow: tomcritchlow.com**
   - Writes "about strategy, independent work, digital gardens, weird internet careers, small-b blogging". It has posts such as "Building a digital garden", "Planting new varietals in my digital garden" and "Of Digital Streams, Campfires and Gardens". The concept is strong but the visual craft is modest. — [tomcritchlow.com](https://tomcritchlow.com/)

7. **Gwern Branwen: gwern.net**
   - "Personal website of Gwern Branwen (writer, self-experimenter, and programmer)". A large essay garden known for meticulous typography and popup link previews. The markup mentions "garden" and "grow". — [gwern.net](https://gwern.net/)

8. **Anthony Fu: antfu.me**
   - "Faint generative branches frame the text" (a procedural branch-growth canvas background). It is decorative, and the site is a developer's whole-person site (projects, posts, talks). — [Colorlib](https://colorlib.com/wp/developer-portfolios/), [antfu.me](https://antfu.me/)

9. **Spencer Chang: spencer.place** (spencerchang.me redirects there)
   - "spencer is an artist, engineer, and toymaker… creat[ing] technology that cultivate[s] interdependence". It presents as an "internet home". The nav is welcome 🚪 / describe 🟠 / collaborate 🌻 / create 💽 / write 🖨️. Visitors can "Change the lights, wave hi, and leave a note", and there is a friends webring and a "WIP FOREVER" label. — [spencer.place](https://spencer.place/)
   - The raw HTML has many "garden" and "plant" tokens (41 and 11), but the fetched rendered text showed no garden imagery, so the garden element is **unconfirmed**. It is a strong experimental and social site either way.

**Other exceptional experimental whole-person sites (not nature-themed)**
- **Lynn Fisher: lynnandtonic.com**. "web designer, CSS developer, and artist from Phoenix, Arizona". Widely cited as a creative-CSS personal site. — [lynnandtonic.com](https://lynnandtonic.com/); [search roundup](https://colorlib.com/wp/personal-websites/)
- **Laurel Schwulst: laurelschwulst.com**. An image-led index of writing, websites, "worlds", teaching, talks and publications. It includes the essay "My website is a shifting house" and "Multidimensional Citation" (an essay on "learning trees"). — [laurelschwulst.com](https://laurelschwulst.com/)
- **Craig Mod: craigmod.com**. "author and photographer… long walks across Japan, pizza toast, books, photography". A whole-person site with writing and photos. — [craigmod.com](https://craigmod.com/)
- **Robin Sloan: robinsloan.com**. A novelist's home page (Moonbound, Sourdough, Mr. Penumbra). — [robinsloan.com](https://www.robinsloan.com/)
- **Nicky Case: ncase.me**. "i make shtuff for curious & playful peeps". — [ncase.me](https://ncase.me/)
- **Kicks Condor: kickscondor.com**. "Leeching and linking in the hypertext kingdom", maximalist hypertext. — [kickscondor.com](https://www.kickscondor.com/)
- **Devine Lu Linvega: wiki.xxiivv.com** ("XXIIVV — In Transit"). A personal wiki. — [wiki.xxiivv.com](https://wiki.xxiivv.com/)
- **Bruno Simon: bruno-simon.com**. A three.js world you drive a car through. Portfolio-leaning. — [bruno-simon.com](https://bruno-simon.com/); [roundup](https://www.figma.com/resource-library/portfolio-website-examples/)
- **Prekesh Chavda: prekesh.design**. "An interactive 3D gallery of selected work." Portfolio-leaning. — [prekesh.design](https://www.prekesh.design/)
- **Melon: melonking.net** ("Melon's ephemeral home on the World Wild Web!") and **sadgrl.online**. Neocities-style indie-web homes. — [melonking.net](https://melonking.net/), [sadgrl.online](https://sadgrl.online/)
- Also verified live: wattenberger.com (Amelia Wattenberger), rauno.me (Rauno Freiberg), frankchimero.com, thesephist.com (Linus Lee), jasonyuan.design, inconvergent.net (Anders Hoff, generative art), tylerxhobbs.com, mattdesl.com. Only the HTTP 200 and title were checked for these.

### Inferences
- In the high-craft tier, the garden metaphor lives in the **content model** (maturity stages, "seeds and saplings", winding linked paths) and in **atmosphere** (Zhao's L-system canopy, Evans's three.js flowers, Fu's generative branches), not in a drawn tree menu. A site that combined Appleton-level illustration or Zhao-level generative craft with a branching menu would be unusual. No such site was found.
- For the lost Nov 2026 site: jzhao.xyz was redesigned with a procedural tree in Aug 2026 and was posting through Oct 2026. It is the highest-craft recent tree site found, though its navigation is not branch-based.

### Gaps
- No Awwwards, godly or Codrops-awarded *personal* site with a garden or tree theme was confirmed. Awwwards search surfaced only agencies (Immersive Garden, Garden Eight) and brand sites (Weleda "The Open Garden"). — [Awwwards Immersive Garden](https://www.awwwards.com/immersivegarden/), [Weleda SOTD](https://www.awwwards.com/sites/weleda-the-open-garden)
- Codrops 2026 roundups are still unread (HTML returned 403, and a request for the RSS feed was denied in this environment).
- Most sites were checked by HTTP status, title, meta and page source, not rendered visually. Visual craft judgments draw on reputation, which the ranking signals, rather than on screenshots.
