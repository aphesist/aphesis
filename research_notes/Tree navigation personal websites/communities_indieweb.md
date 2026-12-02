# Tree navigation personal websites: online communities and the indie web

Scope note: the coordinator widened the brief twice during this research. It went from (1) personal sites with tree or branch navigation, to (2) experimental whole-person sites (about, contact, notes, work, photos), to (3) high-craft sites built on a tree, garden, plant or growth metaphor, ranked by craft. All URLs below were fetched on 2026-12-02 and returned HTTP 200 unless marked otherwise. "Verified nav" means I checked page source or a rendered fetch for the navigation; it does not mean I saw it animate in a browser.

## Which personal sites with tree/branch/rhizome/mind-map navigation were posted to HN, Reddit, lobste.rs and creative-coding circles?

### Takeaway
Searches of community discussion turned up almost nothing. HN Algolia (stories and comments, about 25 phrasings) and the Jan 2026 "Ask HN: Share your personal website" thread produced no site whose navigation draws branches that grow. The closest finds are a nested tree-style menu (giovannifeltrin.com) and Quartz "graph view" gardens. Web-search access to Reddit, Mastodon and Bluesky was ineffective: `site:reddit.com` filters were ignored, so those communities are effectively unsearched.

### Cited Findings
- Algolia queries returned no relevant story for "tree navigation personal site", "website is a tree", "portfolio tree", "personal website tree", "my site is a tree", "navigation is a tree", "branches grow", "click on a branch", "L-system website", "fractal tree menu", "mind map personal website", "rhizome website" or "website as a tree". Results were unrelated (git branches, data structures). — [HN Algolia API](https://hn.algolia.com/api/v1/search?query=website%20is%20a%20tree)
- **giovannifeltrin.com** (Giovanni Feltrin, HN user Gioppix) was posted in "Ask HN: Share your personal website" on 2026-01-16. Another commenter (akst) asked "how'd you feed the tree menu styled like that?" The fetched page shows a nested two-level tree: "Giovanni Feltrin" branches into "Experience" (Kuba Labs, Tesla, Virgo, Unger Academy) and "Education" (MSc/BSc @ UniTrento), with a hint to "Press F1 for help". It is a text and file-tree style, not a painted tree, and the fetch could not confirm any expand animation. The source repo is github.com/gioppix/portfolio5. — [HN comment 46649655](https://news.ycombinator.com/item?id=46649655); [HN reply 46664606](https://news.ycombinator.com/item?id=46664606); [site](https://giovannifeltrin.com/)
- **tacticaltypos.net** (Brandon Perez-Hall) was posted in the same thread on 2026-01-14. A commenter said "using a graph as a way to navigate is super cool". On fetch, the site is a Quartz garden with an Explorer sidebar plus a Quartz "Graph View". Its pages are About, Projects, Now, Tags, Contact and an external weblog. This is a graph analogue, and it is a stock framework feature, not bespoke. — [HN comment 46622845](https://news.ycombinator.com/item?id=46622845); [site](https://tacticaltypos.net/)
- Other experimental personal sites shown on HN in 2026: **jakubhalmes.com/library/**, "Show HN: I turned my quote collection into a walkable 3D library" (2026-07-11). **darrikonn.com**, "Show HN: I turned my personal website into a bash shell (with Vim)" (2026-05-26). Both resolve. — [HN Algolia](https://hn.algolia.com/api/v1/search?tags=story&query=my%20website%20tree); [jakubhalmes.com/library](https://jakubhalmes.com/library/); [darrikonn.com](https://darrikonn.com)
- A Neocities essay classifies site navigation archetypes and treats "tree" navigation as moving between parent and child pages, with the homepage as a map. It is useful vocabulary, not an example site. — [Ruby Klover, "Archetypes of website navigation"](https://warningnonpotablewater.neocities.org/blog/archetypes-of-website-navigation/)

### Inferences
- Branching navigation drawn as a tree seems rare enough that community threads do not surface it under literal search terms. Discovery likely happens visually (screenshots, videos on X or Bluesky), which text search cannot reach.

### Gaps
- Reddit (r/web_design, r/InternetIsBeautiful, r/neocities and others), lobste.rs, dev.to, Mastodon and Bluesky were not effectively searched. The search tool ignored `site:` filters and I did not query their APIs.
- X/Twitter (where the user saw the lost site in Nov 2026) is not searchable with my tools.

## Which exist in the indie web (neocities, personalsit.es, webrings, digital gardens, directories)?

### Takeaway
I bulk-scanned 272 Neocities sites tagged tree, trees, branch(es), roots, rhizome, bonsai, forest, mindmap, hypertext and treehouse for branch-named elements. None had a visual branching menu. The garden metaphor is common in the indie web, but it lives in labels (growth stages), not in branch-shaped navigation. One recent (Nov 2026) Neocities hypertext artwork uses "branches" as its structure.

### Cited Findings
- **quasarlives.neocities.org, "The Lives I Never Lived"**: Neocities lists it as created Nov 11, 2026 and updated about two weeks ago, tagged "hypertext". Its meta description reads "An interactive hypertext artwork about possible lives, family histories, and imagined futures." Source check: a landing page with three world buttons (Possible Lives / Future Artifacts / Other Universes) opens retro window overlays. Each node is labelled "BRANCH 00x" and offers "CHOOSE A PATH" choice buttons, with a back stack. It is branching narrative, not a drawn tree. The header links an artist portfolio, divokaplaneta.portfoliobox.net (Jacqueline Yanez Juarez). **Flag: recent (Nov 2026)**, worth showing the user in case it is the lost site, though it does not match "branches grow" visually. — [site](https://quasarlives.neocities.org/); [Neocities profile](https://neocities.org/site/quasarlives); [artist portfolio](https://divokaplaneta.portfoliobox.net/)
- **intertwingled.neocities.org**: an anonymous, single-page research log on hypertext (Memex, Ted Nelson, linking, annotation), dated Jul–Aug 2026. It discusses branching text, but its navigation is linear scrolling. — [site](https://intertwingled.neocities.org/)
- **Maggie Appleton's garden** labels notes by growth stage: seedling, budding, evergreen (source counts: 51 / 124 / 207 occurrences). It has essays, notes, patterns and an antilibrary. It is high craft and illustrated, but its navigation is a filtered list, not branches. — [maggieappleton.com/garden](https://maggieappleton.com/garden)
- **Brad Woods Digital Garden**: notes carry "PLANTED" and "TENDED" stages. It has a category sidebar that expands into subtopics (three.js, shaders, SVG, game dev journal) and card grids with hover images. It is about creative coding, with no drawn garden on the homepage. — [garden.bradwoods.io](https://garden.bradwoods.io/)
- **Ryan P. Randall**: keeps a "Links Rhizome" page explaining a rhizome metaphor for his links page. Text only. — [site](https://www.ryanpatrickrandall.com/links-rhizome/)
- **Artnauts Rhizomatic Map**: an interactive map where selecting an artist "reveal[s] their rhizome" across locations. It is an archive project, not a personal site. — [site](https://rvaughanart.github.io/artnauts-rhizome-map/)
- **Directories verified live**: [personalsit.es](https://personalsit.es/), [ooh.directory](https://ooh.directory/), [32bit.cafe](https://32bit.cafe/), [yesterweb.org](https://yesterweb.org/), [Neocities tag: trees](https://neocities.org/browse?tag=trees).

### Inferences
- In the indie web, "tree" usually means a link list (for example, cybermisc.neocities.org/tree) or a linktree clone. Visual branch navigation is more likely in WebGL/creative-dev portfolios than on Neocities.

### Gaps
- I did not crawl the xxiivv webring members, the hotline webring, or the MaggieAppleton/digital-gardeners list site by site, because of the time budget.

## Who made them, and how does the branching behave? (incl. widened brief: high-craft nature-metaphor and experimental personal sites)

### Takeaway
I found no verified high-craft (Awwwards/godly-calibre) personal site whose navigation is a growing tree or garden. The best tree-navigation match is a rough student demo. For the refined brief, the strongest verified sites are celebrated indie-web personal sites with garden metaphors or exceptional experimental craft. They are ranked below by craft and coherence (my judgement).

### Cited Findings
Ranked candidates (all resolve, 200):
1. **Maggie Appleton, garden** (illustrator and designer): growth-stage taxonomy, hand-drawn illustrations, plus about, notes and essays. The most carefully worked-out garden metaphor among these sites. — [maggieappleton.com/garden](https://maggieappleton.com/garden)
2. **Devine Lu Linvega, XXIIVV wiki / Hundred Rabbits**: a hand-built wiki with journal, now and about pages. The xxiivv.com front is an experimental piece titled "Echorridoors". Celebrated in the indie web, and the hub of the XXIIVV webring. — [wiki.xxiivv.com](https://wiki.xxiivv.com/site/home.html); [xxiivv.com](https://xxiivv.com/); [100r.co](https://100r.co/)
3. **Laurel Schwulst**: an artist's personal site organised by medium (writing, world, website, teaching, talk) with a "today" page. Highly regarded in art and design web circles. — [laurelschwulst.com](https://laurelschwulst.com/)
4. **Robin Sloan**: an author's site with about, notes, contact, projects and a newsletter. Carefully designed. — [robinsloan.com](https://www.robinsloan.com/)
5. **Brad Woods Digital Garden**: planted and tended stages, with an expanding nested topic tree in the sidebar (a light tree-nav element). — [garden.bradwoods.io](https://garden.bradwoods.io/)
6. **Kicks Condor**: hypertext-maximalist personal site (about, notes, photos, projects). — [kickscondor.com](https://www.kickscondor.com/)
7. **Nathalie Lawhead**: net-art and game artist, with an exuberant personal blog site (The Candybox Blog). The root redirects to /candybox/. — [nathalielawhead.com](http://www.nathalielawhead.com/candybox/)
8. **Olia Lialina**: net-art pioneer's work site. — [art.teleportacia.org](https://art.teleportacia.org/)
9. **Indie-web whole-person gems** (about, blog, guestbook, photos): [dimden.dev](https://dimden.dev/) ("dimden's hotel"), [cinni.net](https://cinni.net/) ("cinni's dream home"), [petrapixel.neocities.org](https://petrapixel.neocities.org/) (has a garden page), [sadgrl.online](https://sadgrl.online/), [melonland.net](https://melonland.net/).
10. **Experimental craft (more portfolio-leaning)**: [lynnandtonic.com](https://lynnandtonic.com/) (Lynn Fisher, annual redesigns), [bruno-simon.com](https://bruno-simon.com/) (driveable 3D world), [mrdoob.com](https://mrdoob.com/), [ciechanow.ski](https://ciechanow.ski/), [frankchimero.com](https://frankchimero.com/).
- **Tree-nav demo (weak; include only as a fallback)**: "SEAN – The Digital Me" by Sean Jhanz D. Nisperos (GitHub Sean-tzy). The source has `branch-tab`, `branch-panel`, `leaf-list` and roots classes, with SVG and canvas. The repo describes five branches (Academic, Personal, Cybersecurity, Competitions & Organizations, Achievements & Certifications) and 13 leaves, explored by hover or tap. It matches "4+ branches revealing options", but it reads as a student project, with "[Your Name]" placeholder text noted in the repo. — [live](https://sean-tzy.github.io/SeanPortfolio/); [repo](https://github.com/Sean-tzy/SeanPortfolio)
- **yugop.com** (Yugo Nakamura, a famed interaction designer) currently shows "UNDER MAINTENANCE". — [yugop.com](https://yugop.com/)

### Inferences
- If the user's lost Nov 2026 site was a painted or branching tree with 4+ growing branches, it is probably a newer WebGL/SVG creative-dev site shared visually on X. The communities and directories I could search do not index it. Searching X, Bluesky or Are.na by image or video would be the next step.

### Gaps
- I could not verify craft-level tree navigation on any Awwwards or godly personal site. An Awwwards search returned only the agency site Immersive Garden (SOTD Jan 7, 2025), which is not personal. — [Awwwards on X](https://twitter.com/awwwards/status/1876554882020155500)
- Rankings are subjective. I did not watch any site's interactions in a real browser.
