# Tree navigation personal websites: design galleries and personal-site directories

Research date: 2026-12-02. Method: web search across gallery names and terms (tree, branch, rhizome, mycelium, mind map, Twitter/X viral), direct fetches of gallery feature pages, the Are.na public API (channel search and channel contents), and curl checks that each candidate resolves.

Overall result: the gallery route turned up very little. No gallery-featured personal site with true click-to-grow branching navigation (4+ branches that extend into sub-options) could be confirmed. Below are the verified leads closest to the brief, each labelled by how well it matches.

## Which gallery/directory-featured sites use tree, branch, root, rhizome, mycelium, botanical or mind-map navigation?

### Takeaway
None of the major galleries (Awwwards, Hoverstates, SiteInspire, godly, etc.) surfaced through search with a confirmed tree or branch navigation. The best verified matches are a curated Are.na entry, Thinking with Moss, which lets you browse as a "tree", "root" or "moss", and a small open-source "Portfolio Tree" generator. Hoverstates and Awwwards produced only loose analogues: a Venn layout, node lists and a spiral.

### Cited Findings
- **Thinking with Moss**: https://www.thinkingwithmoss.net/tree (resolves, HTTP 200, checked 2026-12-02). Its page text says: "There are three possible ways this archive can be navigated, as a tree, as a root or as a moss." The first two are described as traditional archival structures, "arboreal" filtering from general to specific and "rhizomatic" lateral browsing. The moss mode follows a "flat ontology where the entire architecture of the site is open to the user to traverse from the first page." The page source loads d3 and contains tree, branch and root logic. Credited contributors include Tega Brain, Ahmed Ansari and a historian of colonial natural history who "is currently working on a book about moss". Source: the page's own content at https://www.thinkingwithmoss.net/tree. **It is a collaborative research archive (about William Mitten's moss collection), not a personal portfolio.**
  - Featured: added to the Are.na channel "websites with novel navigation" on **2026-11-11** (the /tree view). The /moss view was added earlier, on 2026-08-07. Source: https://www.are.na/channel/websites-with-novel-navigation (via API https://api.are.na/v2/channels/websites-with-novel-navigation/contents).
- **Portfolio Tree (作品树)** by GitHub user "Electro-Dig". Repo: https://github.com/Electro-Dig/portfolio-tree. Demo: https://electro-dig.github.io/portfolio-tree/ (resolves, HTTP 200). Tree mode: https://electro-dig.github.io/portfolio-tree/?mode=tree. In tree mode the trunk is time (later works sit higher), big branches are fields that sprout in the month they started, sub-branches are themes, and works hang at the twig ends. The default "growth map" mode grows a line out of a central circle for each field. You pan, zoom and click works to open them, and a "watch it grow" animation builds the map. The UI is in Chinese. The repo has 3 commits and 0 stars, and no creation date or feature was found. Source: https://github.com/Electro-Dig/portfolio-tree
- **Lynne Carty**: http://lynnecarty.info. Hoverstates featured it on **31 Oct 2019**, describing it as "A living amorphous venn of projects", a fluid layout of shapes that sorts projects into categories. Source: https://www.hoverstat.es/features/lynne-carty/. It is also in the Are.na channel "Notable Nav" (added 2020-02-14): https://www.are.na/channel/notable-nav. **The domain did not resolve from my environment on 2026-12-02 (curl returned 000).** It may be down or blocked here. Analogue only: organic clustering, not a tree.
- Hoverstates search snippets also mention a Simon Denny site with a "node-based multi-column list view" and Atelier Andrea Gassner, which "expands and contracts". These are column and node lists, not trees, and I did not fetch them. Source: https://www.hoverstat.es/archive/?tags=portfolio (search snippet only).
- Awwwards' "Unusual Navigation" inspiration listings surfaced no tree or branch portfolio. The closest items were a spiral-animation nav on Ausra Babiedaite's portfolio (https://www.awwwards.com/inspiration/navigation-ausra-babiedaite) and DVEIN's experimental canvas nav, which is an agency site (https://www.awwwards.com/inspiration/experimental-canvas-navigation-dvein-agency-portfolio). Neither is described as branching.
- `bento-tree-portfolio` (GitHub, omerfarukoktay112-max) is a React portfolio with "an organic SVG branch layout connecting project, skill, and contact cards to a central profile". It is a template, not a featured live site, and I did not fetch it. Source: https://github.com/omerfarukoktay112-max/bento-tree-portfolio (search snippet).
- Are.na has active channels for unusual navigation, useful for further manual browsing: "websites with novel navigation" (21 blocks, updated 2026-12-02), "Notable Nav" (43, updated 2026-11-18), "Websites: Interactions & Navigations" (84, updated 2026-10-13), "Web Design / Components / Navigation" (81, updated 2026-12-02), "Website: Small Inspo: Navigation" (87) and "Experimental Navigation" (8). Source: Are.na API search https://api.are.na/v2/search/channels?q=website%20navigation

### Inferences
- Thinking with Moss is the strongest concept match to "branching painting" navigation found here. Being a team archive, it fails the personal-site rule, but it is a useful reference and was being curated in Nov 2026.
- A true click-to-grow tree nav on a personal site seems rare enough that the big galleries' tag systems don't index it. Godly, SiteInspire and minimal.gallery have no "tree" tag that search could reach.

### Gaps
- godly.website, siteinspire.com, minimal.gallery, httpster, curated.design, lapa.ninja, cssdesignawards, onepagelove and land-book could not be searched by keyword through the tools here. Search engines returned no indexed pages pairing them with tree/branch navigation, and their in-site search is JavaScript-driven. Each needs manual browsing.
- I did not render any site in a browser, so the actual click behaviour (whether branches visibly extend) is inferred from page text and source, not observed.

## Which are personal (individual designers, artists, developers, writers) rather than agencies/brands?

### Takeaway
Of the verified leads, only Portfolio Tree, a personal-portfolio generator by an individual GitHub user, and Lynne Carty's site, an individual designer's portfolio and an analogue only, are personal. Thinking with Moss is a collaborative research archive. DVEIN is an agency.

### Cited Findings
- Portfolio Tree: an individual's tool and portfolio. The account's real name is not given. — [GitHub](https://github.com/Electro-Dig/portfolio-tree)
- Lynne Carty: individual designer portfolio. — [Hoverstates](https://www.hoverstat.es/features/lynne-carty/)
- Thinking with Moss: a team project with several credited contributors, including Tega Brain and Ahmed Ansari. — [thinkingwithmoss.net](https://www.thinkingwithmoss.net/tree)
- Trevor Van de Velde (https://trevorvandevel.de/, "Composer & Creative Technologist") is a personal site added to "websites with novel navigation" on 2026-12-01. It resolves (HTTP 200), but its 964-byte HTML shell shows no tree or branch keywords, so its nav type is unconfirmed. — [Are.na channel](https://www.are.na/channel/websites-with-novel-navigation)

### Inferences
- Trevor Van de Velde was added very recently to a novel-navigation channel and is personal. It deserves a manual look in a browser because its nav is rendered client-side.

### Gaps
- No personal site with a confirmed 4+ branch, click-to-extend tree nav was found in this gallery pass.

## Which were featured recently (2025–2026), especially Nov 2026? (incl. the lost Twitter/X site)

### Takeaway
Recent items found: Thinking with Moss /tree (Are.na, 11 Nov 2026) and Trevor Van de Velde (Are.na, 1 Dec 2026). Neither can be tied to a viral Twitter/X post. Search found nothing about a viral tree-navigation personal site on X in Nov 2026.

### Cited Findings
- Thinking with Moss /tree, added 2026-11-11 to "websites with novel navigation". — [Are.na](https://www.are.na/channel/websites-with-novel-navigation)
- Trevor Van de Velde, added 2026-12-01 to the same channel. — [Are.na](https://www.are.na/channel/websites-with-novel-navigation)
- Other Nov 2026 additions to that channel (thonik.nl on 2026-11-24, an agency; Agora by Centre d'Art Contemporain Genève on 2026-11-12, an institution) are not personal sites. — [Are.na](https://www.are.na/channel/websites-with-novel-navigation)
- A search for "twitter viral personal website navigation tree branches November 2026" returned only generic site-structure articles, with no viral post or site. — WebSearch, 2026-12-02 (no relevant source)

### Inferences
- **Flag for the user:** Thinking with Moss (/tree view) is the recent candidate most likely to match "a site with tree navigation seen in Nov 2026", even though it is not a personal portfolio. If the lost site was described as an archive or botanical project, this may be it.

### Gaps
- X/Twitter content is not indexed by the search tools available here. The lost site could not be traced through X.
- No Awwwards or godly feature dates for Nov 2026 tree-navigation sites could be found.
