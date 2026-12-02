# Tree navigation personal websites: social media and the lost Nov 2026 site

Method note: X/Twitter content was largely not reachable. x.com returned HTTP 402, the xcancel.com search returned HTTP 451, and GitHub API access to the directory repository was blocked in this session. Search engines index very few tweets. About 20 searches and fetches were run, covering x.com site filters, Bluesky/atproto, HN, Reddit, Awwwards, L-system and generative-tree phrasings, and ink/sumi-e/watercolor phrasings. Live URLs were checked with curl (HTTP 200) on 2026-12-02.

## Which personal sites with clickable growing branches / tree-painting navigation were posted on social media in Nov 2026, and who made them?

### Takeaway
I could not identify the lost site. No indexed tweet, Bluesky post or round-up from Nov 2026 describes a painted tree whose branches grow on click to reveal links. The closest social context is a large X wave of personal-website sharing in September 2026, plus an X "trending" story built from it. The lost site may have come out of that wave or its later echoes, but this is unconfirmed.

### Cited Findings
- X ran a trending story, "Designers Share Personal Websites That Escape the Internet Noise". The search index described it as about 85 days old (so early September 2026, not November). It covers replies to Benji Taylor's post: "personal sites featuring embedded sounds, hand-drawn illustrations, Game Boy controls, and minimalist designs". Examples named include Emily Sundberg's homepage, Yoshik Karnawat's pixel-art games and Katherine Dee's 1998-style page. The page itself could not be fetched (HTTP 402). — [X trending](https://x.com/i/trending/2096761088536613210)
- A related story was titled "Creators Share Personal Websites That Feel Like Escapes from the Internet" (41 posts). Its posts repeat the line "A personal website should feel like you've briefly left the rest of the internet." This comes from the search summary of the same trending page. — [X trending](https://x.com/i/trending/2096761088536613210)
- A community directory collects 582 personal websites from two X threads: Benji Taylor (@benjitaylor), Sep 6, 2026, and John (@ionleu), "drop your personal website", Sep 13, 2026. The README has no per-site descriptions, so it could not be filtered for tree navigation. — [personal-website-directory](https://github.com/aloksharma-me/personal-website-directory)
- An example post from that wave: Yoshik, "Nobody has a better personal website than mine". — [X post](https://x.com/AskYoshik/status/2096953802926784795)
- In an earlier wave (2023), Brian Lovin started a thread where designers shared their personal sites and favourite design details. — [X post](https://x.com/brian_lovin/status/1660797673988067328)

### Inferences
- The best lead for the lost site is the 582-site directory. Sites from those September threads kept being re-shared through the autumn. Browsing the directory's live web UI by hand, or asking the user whether the tweet was a reply in a "drop your personal website" thread, would be the most efficient next step.
- Confidence that any candidate below is the user's lost site: **low (under 10%) for all of them**. None matches "drawn like a painting", and none is confirmed as shared on X in Nov 2026.

### Gaps
- X search (native, Nitter/xcancel, twstalker) could not be accessed: payment wall and legal block. Tweets from Nov 2026 about tree/branch sites are therefore unverified either way.
- Bluesky search returned only atproto site-builder repositories (spores.garden, blento) and nothing tree-navigation related.
- No newsletter round-up (Sidebar, WebCurios and similar) mentioning a tree-painting personal site was found.

## Which other sites with this nav pattern have been shared (portfolios with branching / tree navigation)?

### Takeaway
Several 2026 personal portfolios and tools use tree or branch metaphors for navigation, all verified live. They are mostly code-drawn SVG/canvas trees, not painterly ones. None was confirmed as shared socially, since they surfaced via GitHub rather than social posts.

### Cited Findings
- **Omer Faruk Oktay – bento-tree-portfolio** (personal portfolio, 2026). A central profile card has SVG bezier branches out to project, skill and contact cards. Branches are "computed live from real DOM coordinates" and "drawn with a growth animation on load". The growth plays on load, not on click, and the style is dark and glassy. Live: https://omerfarukoktay112-max.github.io/bento-tree-portfolio/ (200). — [GitHub](https://github.com/omerfarukoktay112-max/bento-tree-portfolio)
- **Pyae Sone Htut (Harry-Pyae) – Portfolio**. The portfolio is laid out as a single tree with a trunk, project/section branches and roots. Branch labels sit on a spiral, and clicking one switches to that branch's projects; a connection "draws in" from the new branch node. Light flows up the trunk. Projects open an inspection view with `#/project/<id>` routes. Live: https://harry-portfolio-tau.vercel.app/ (200). — [GitHub](https://github.com/Harry-Pyae/Portfolio)
- **JachymD – interactive portfolio map** (projects imported 23 Sep 2026). This is a radial analogue, not a drawn tree: clicking a circle opens its branch, children emerge from behind it and the camera glides toward them, and clicking again folds the branch away. There is no public live URL; it runs from a local index.html. — [GitHub](https://github.com/jachymd/PortfolioPrototype)
- **Electro-Dig – portfolio-tree** (an MIT tool, not a personal site). It visualises a portfolio as a tree: the trunk is time, big branches are fields, sub-branches are themes and works hang at the twig ends. It can be panned, zoomed and opened, and replays the growth. The demo content is fictional. Live: https://electro-dig.github.io/portfolio-tree/?mode=tree (200). — [GitHub](https://github.com/Electro-Dig/portfolio-tree)
- **jzhao.xyz – "dappled light"** (Aug 2, 2026). The personal site was rebuilt around a procedural tree shader inspired by L-systems, with wind and parallax. The post does not describe the tree as clickable navigation; it is a related aesthetic, not the pattern. — [Post](https://jzhao.xyz/posts/dappled-light)
- **A v0.dev "link tree" design**: a tree with seven branches where clicking a branch opens a modal of that topic's links. This is a generated prototype, not a confirmed personal site, and is unverified as live or shared. — [v0](https://v0.dev/chat/link-tree-website-design-TSfu4FJrb5e)
- **Non-personal reference: Hyperbolic Tree of Life**: you click a branch to open it and browse species. This is a scientific visualisation and is useful only as an interaction reference. — [Site](https://hyperbolic-tree-of-life.github.io/)

### Inferences
- The "click a branch, it extends, sub-links appear" pattern in a painterly or illustrated style appears to be rare enough that search engines do not index it under any obvious phrasing. The lost site is probably a small hand-built page, discoverable only through the original tweet or a reply thread.
- Harry-Pyae's portfolio is the closest functional match (clicking branches draws new connections and reveals that branch's projects), but it is a dark tech aesthetic, not a painting.

### Gaps
- For none of the above could a social post date or author post be found, so "shared socially" is unconfirmed for all of them.
- Awwwards "Unusual Navigation" listings were surfaced, but no tree-branch personal site was confirmed among them.
