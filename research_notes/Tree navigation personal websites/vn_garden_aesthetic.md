# VN garden aesthetic: the art style, websites that do it, and how to build it

Research date: 2026-12-02. URL checks were run with curl (HTTP status and `<title>`) in this session. GitHub, Shadertoy and tympanus.net (Codrops) all return 403 to this sandbox, so links on those hosts come from search results and are marked "not loaded here".

## What defines the background art of Subahibi, Tsui no Sora and Aoi Tori (and similar)?

### Takeaway
None of the sources I found analyses these games' backgrounds. The credits are verifiable, though, and they correct two of the brief's premises. Subahibi and Tsui no Sora are KeroQ games directed by SCA-Ji. They share one world and some of the same background art. Aoi Tori's backgrounds come from a dedicated background artist (y.ish), not from its character artists. The visual traits the user lists (low angle through grass, telephone wires, bloom) are well known, but here they are an inference, not something a source confirms.

### Cited findings
- **Subahibi's developer is credited as KeroQ, not "SukeraSono".** *Subarashiki Hibi ~Furenzoku Sonzai~* (素晴らしき日々～不連続存在～), released 2010-03-26. The English title is *Wonderful Everyday ~Diskontinuierliches Dasein~*. — [VNDB v3144](https://vndb.org/v3144) (read through the VNDB API); [Wikipedia](https://en.wikipedia.org/wiki/Wonderful_Everyday:_Diskontinuierliches_Dasein)
- **Subahibi art credits:**
  - Character art: Motoyon, Suzuri, karory and Kagome.
  - Background art: Arakawa Hisashi, Yoshida Seiji, Akasaka Aka, and Sukaji/SCA-Ji (credited as "assistant artist, BG").
  - SCA-Ji is also director and producer, with credits for "effect designs, planning, coloring".
  - Yuzuriha is credited for script, ED movie and effect direction; Kotoruri. for design, materials and UI.

  Akasaka Aka is the creator of *Kaguya-sama*. — [VNDB v3144](https://vndb.org/v3144); [Wikipedia](https://en.wikipedia.org/wiki/Wonderful_Everyday:_Diskontinuierliches_Dasein)
- **Tsui no Sora was KeroQ's first game**, released 1999-08-27. SCA-Ji directed it and is credited for planning, CG graphics, game design and most of the character designs. Motoyon and Ninomii Taichou did CG. — [VNDB v3246](https://vndb.org/v3246)
- **Subahibi grew out of a planned Tsui no Sora remake.** KeroQ began a remake, but the project grew until SCA-Ji treated it as a new work. Subahibi is an "expanded retelling": Tsui no Sora draws mainly on Nietzsche, Subahibi on Wittgenstein's *Tractatus*. — [Wikipedia](https://en.wikipedia.org/wiki/Wonderful_Everyday:_Diskontinuierliches_Dasein)
- **The remake shipped in 2020, not 2006.** A remade Tsui no Sora, with new art, came out in the Subahibi 10th Anniversary Special Edition (2020-12-25). I found no source for a 2006 remake, so the date in the brief should be checked. — [Wikipedia](https://en.wikipedia.org/wiki/Wonderful_Everyday:_Diskontinuierliches_Dasein)
- **The remake reuses Subahibi's backgrounds.** A user review says "many background elements are ripped right from Subahibi". Motoyon and SCA-Ji take lead art roles. This is a user review, not an authoritative source. — [Backloggd (user review)](https://www.backloggd.com/u/Loroto/likes/)
- **Aoi Tori credits** (Purple software, 2017-11-24):
  - Director: Yu.
  - Character art: Akio and COQ.
  - Background art: y.ish.
  - SD art: Annou Eight.

  The setting is a remote mountain missionary girls' boarding school in winter, starting in November. — [VNDB v21523](https://vndb.org/v21523)
- **Purple software's previous game used a dedicated event-CG background artist.** On *Amatsutsumi* (2016) the director was again Yu, and meiz is credited for "Event CG backgrounds". — [VNDB v18852](https://vndb.org/v18852)
- **Subahibi's sky motif lives in its story and imagery.** The premise is a ritual of "returning to the sky", a stuffed toy falling through the air, and the Summer Triangle overhead. This is the narrative basis for the upward camera and the sky-dominated frames. — [VNDB v3144 description (from Steam)](https://vndb.org/v3144)
- **Related reference: a Shinkai-style night sky.** A Blender walkthrough builds one from a dome with Voronoi clouds, a galaxy gradient and northern lights. It is a useful recipe for a shader version. — [Frances Ng](https://www.franxyz.com/blog/2022/03/shinkai-makoto-style-night-sky-with-northern-lights/) (the domain was checked here and returns 200)

### Inferences
The following is common knowledge about the genre. None of it was confirmed by a source in this session. Present it as a description, not as a citation.
- **Composition:**
  - A low camera, often at grass height, tilted up at a sky that fills about two thirds of the frame.
  - Foreground flowers or grass blades, sparse and out of focus, cut across the frame.
  - Telephone poles and wires as thin dark diagonals, the only "graphic" lines against a soft sky.
  - Rooftops, water towers and school railings seen from below.
- **Colour and light:**
  - Summer skies in two moods. One is washed out, near-white and pastel, as if overexposed. The other is saturated, high-contrast cobalt with towering cumulonimbus.
  - Heavy bloom or halation around the sun and the cloud edges.
  - Lens flare and chromatic fringes.
  - Dusk gradients from orange to violet.
- **Technique:**
  - Late-1990s to 2000s eroge backgrounds were often photo-based: traced or painted over photos, with filters applied.
  - Subahibi in particular mixes this with collage, glitch and full-screen text passages. Wikipedia confirms only the full-screen text segments; the collage and glitch elements are an inference.
- **Craft takeaway for the web:** the look needs only a few layers.
  1. A vertical sky gradient with a bloom pass.
  2. A few silhouette layers: poles, wires, flower stems.
  3. A post-process pass for painterly texture, either Kuwahara or paper grain.
  4. An overexposure curve to wash out the highlights.

### Gaps
- I found no interview or article on the background art direction of Subahibi, Tsui no Sora or Aoi Tori in English. Japanese sources would be next: SCA-自 on Moegirlpedia (https://zh.moegirl.org.cn/SCA-自, not fetched), artbooks, and staff blogs for y.ish and Arakawa Hisashi.
- The 1999 versus 2006 remake question is unresolved. Wikipedia mentions only the 2020 remake.
- I found no source analysing "Key/Visual Arts summer backgrounds" or Lain's washed-out photo-bashing.

## Anchor reference: how the henry.codes footer is built, and which sites share its stippled, monochrome look

### Takeaway
I read the live source. The henry.codes footer is not a 3D point cloud and not three.js. It is one pre-rendered stippled bitmap: a transparent PNG made in Photoshop, 3024×1077 px. A hand-written raw-WebGL fragment shader animates it: simplex-noise "wind" sway, an upward drift that fades with height, per-row jitter, an optional RGB split, faint VHS static, and a discard of every pixel brighter than 0.7 luminance. The "living" stipple feel is a cheap UV-displacement shader over a static image. It can be reproduced for a VN-style low-angle garden by stippling a garden image instead of a skyline.

### Cited findings
**Live source of henry.codes (Henry Desroches)**

Everything below was read directly from the live site, which loads with HTTP 200 (title "Henry From Online"). The site is built with Eleventy (meta generator "eleventy").
- **Markup.** The footer starts as a `<picture>` with `<img class="footer-border">` (`/img/footer-border-{400,800,1400,3024}w.webp/.jpeg`, 3024×1077, `loading="lazy"`). When JavaScript runs, a `<canvas>` is inserted before the image. The CSS rule `picture:has(.footer-border):has(canvas) img{display:none}` then hides the image, so the static picture is the no-JS and no-WebGL fallback. — [henry.codes](https://henry.codes/) and [/css/style.css](https://henry.codes/css/style.css)
- **Lazy loading.** `index.js` lazy-imports the module only when the element exists: `if (document.querySelector('.footer-border')) import('./FooterShader-AfPgh1zf.js')`. — [henry.codes/js/index.js](https://henry.codes/js/index.js)
- **Raw WebGL, no three.js.** `FooterShader` calls `canvas.getContext('webgl')` and draws one full-screen quad (`TRIANGLE_STRIP`) textured with `/img/footer-border.png`. The canvas renders at 3× its client size, and the loop stops when `prefers-reduced-motion: reduce` is set. A hidden dat.GUI with "Wind", "VHS" and "Drift" folders exposes the parameters for tuning. — [FooterShader-AfPgh1zf.js](https://henry.codes/js/FooterShader-AfPgh1zf.js)
- **The fragment shader, in order:**
  1. Two octaves of 2D simplex noise (Ashima/McEwan `snoise`) offset the UVs as "wind": `WIND_SCALE 3.0`, `WIND_SPEED 0.2`, `WIND_AMPLITUDE (0.001, 0.004)`.
  2. A drift offset from two more noise layers, multiplied by `(1-uv.y)²` so the top moves most and the ground stays put: `DRIFT_SCALE 5.0`, `DRIFT_INTENSITY 0.001`, `VERTICAL_BIAS 0.01`.
  3. A per-row random horizontal jitter: `JITTER_INTENSITY 0.001`.
  4. An RGB channel split: `COLOR_SHIFT`, which defaults to 0.
  5. VHS value-noise static mixed in at 1%.
  6. `if (luminance > 0.7) discard;`

  — [FooterShader-AfPgh1zf.js](https://henry.codes/js/FooterShader-AfPgh1zf.js)
- **The source image.** `footer-border.png` is RGBA, 3024×1077, and its XMP says "Adobe Photoshop 25.12 (Macintosh)", created 2024-10-23. The palette is almost two-tone:
  - transparent background;
  - a solid warm near-black ground, RGB (42, 39, 34), filling the lower part;
  - light-grey dots, around value 155, scattered densely low and sparsely high, forming vertical towers and spires.

  The skyline includes gothic, cathedral-like towers on the left, which fits the gargoyle image used elsewhere on the site (`/img/gargoyle-with-texture-optimized.png`). — measured from [henry.codes/img/footer-border.png](https://henry.codes/img/footer-border.png) in this session
- **No write-up found.** I found no blog post by the author on how the image was made. A search only surfaced his older portfolio repo, xdesro/vogue. — [search result: github.com/xdesro/vogue](https://www.github.com/xdesro/vogue) (GitHub not loaded here)

**Other high-craft sites with monochrome, stippled, point-cloud or particle nature scenes**

Each was loaded with HTTP 200 in this session unless marked otherwise.
1. **Penderecki's Garden** by Huncwot, Warsaw. Drone photogrammetry of the composer's real garden and arboretum, turned into a navigable WebGL point cloud. Custom GLSL makes the particles sway, and the manor scan reacts to audio through a Web Audio analyser. Stack: three.js, TypeScript and GSAP. This is the strongest "garden as point cloud" precedent. — [pendereckisgarden.pl/en](https://pendereckisgarden.pl/en) (200); details from the [webgpu.com showcase](https://www.webgpu.com/showcase/pendereckis-garden-threejs-point-cloud-photogrammetry/) (fetched once; later blocked by a 429 checkpoint)
2. **"Dappled" forest concept site** by Dappled Studio, Melbourne. About 420k `GL_POINTS`, with a separate GLSL shader for each of water, grass, canopy, mist and dust. Simplex-noise wind runs in the vertex shaders. Trees are made by reading pixels from hand-painted watercolour plates on a 2D canvas and emitting one dot per pixel that survives. This "painting → dots" pipeline is the exact one needed for a VN garden. The author reports 120 fps. — [three.js forum post](https://discourse.threejs.org/t/dappled-take-a-stroll-through-my-3d-australian-forest-concept-website/93977)
   - The live concept URL is not given in the post. The studio site [dappled.com.au](https://dappled.com.au) loads, but it is not confirmed to host the forest.
3. **Igloo Inc.** A particle and point-cloud heavy, largely monochrome WebGL site, frequently cited as a high-craft reference. — [igloo.inc](https://www.igloo.inc/) (200). The description is my assessment, not a source.
4. **Arbor (recreation)**: about 38.9k additive particles form a luminous point-cloud tree over a stippled dot-matrix field of about 36k points in rings. three.js and GLSL. — [github.com/phalla-doll/arbor-generative](https://github.com/phalla-doll/arbor-generative) (from search; GitHub not loaded here)
5. **three.js official examples** for point-cloud basics: [particles waves](https://threejs.org/examples/webgl_points_waves.html) (200) and the [PCD loader](https://threejs.org/examples/webgl_loader_pcd.html) (200, which loads real LiDAR-style `.pcd` scans). For large scans there is [Potree](https://potree.github.io/) (200), a WebGL point-cloud renderer for huge LiDAR datasets.

**Techniques and tutorials for the stippled or dithered look**
- **Weighted Voronoi stippling:**
  - [The Coding Train challenge #181, "Weighted Voronoi Stippling"](https://thecodingtrain.com/challenges/181-image-stippling) (200): p5.js with d3-delaunay, a CPU implementation that is easy to follow.
  - [Matt Keeter's "Swingline"](https://mattkeeter.com/projects/swingline) (200): a pure-GPU implementation with GLSL for the weighted-centroid step.
  - The original paper is Secord 2002, [UBC PDF](https://www.cs.ubc.ca/labs/imager/tr/2002/secord2002b/secord.2002b.pdf) (from search).
  - Observable notebooks such as [@mbostock/voronoi-stippling](https://observablehq.com/@mbostock/voronoi-stippling) returned a 429 checkpoint here, so they are not verified.
- **Dithering post-process:**
  - [Maxime Heckel, "The Art of Dithering and Retro Shading for the Web"](https://blog.maximeheckel.com/posts/the-art-of-dithering-and-retro-shading-web) (200): R3F custom dithering pass.
  - [Codrops, "Building a Real-Time Dithering Shader"](https://tympanus.net/codrops/2025/06/04/building-a-real-time-dithering-shader/), June 2025: a postprocessing `Effect` with ordered 4×4 Bayer dithering, pixelation and a grayscale option, combinable with Bloom. Repo: [niccolofanton/dithering-shader](https://github.com/niccolofanton/dithering-shader), MIT. Both are 403 or unchecked here, known from search.
  - [Codrops, "Efecto: real-time ASCII and dithering effects"](https://tympanus.net/codrops/2026/01/04/efecto-building-real-time-ascii-and-dithering-effects-with-webgl-shaders) (2026, from search).
  - [mblode/dither-3d](https://github.com/mblode/dither-3d): blue-noise dithering that uses the depth buffer, inspired by *Return of the Obra Dinn* (from search).
  - [Codrops, "Interactive WebGL Backgrounds: Bayer Dithering"](https://tympanus.net/codrops/2025/07/30/interactive-webgl-backgrounds-a-quick-guide-to-bayer-dithering/): click ripples rendered in dither (from search).

### Inferences
- **Fastest faithful path: copy henry.codes' architecture.**
  1. Make one low-angle VN garden composition: a photo or painting of grass and flowers seen from below, telephone poles and wires, and sky.
  2. Stipple it offline in two tones, using Photoshop halftone or diffusion dither, Coding Train-style Voronoi stippling, or StippleGen.
  3. Export a transparent PNG with a warm near-black ground.
  4. Animate it with a single fragment shader: noise wind weighted toward the top (grass and flowers sway, the ground stays put), a slow drift and a faint VHS jitter.

  This is cheap, accessible (it degrades to `<img>` and respects reduced motion) and fits a static or Eleventy site.
- **The user's water ripple fits into the same shader.** Add a ping-pong heightfield ripple texture, and use its gradient as one more UV offset next to the wind. The luminance discard (`> 0.7`) keeps the white page showing through.
- **Higher-craft path, true 3D points (the Dappled or Penderecki approach):**
  1. Sample the painted or stippled plates into `THREE.Points` at layered depths: foreground flowers, mid grass, poles, sky dots.
  2. Put noise wind in the vertex shader.
  3. Fade point density and size with height (dense at the ground, sparse at the top), as in henry.codes.
  4. Use a low camera looking up for the VN angle, and give the scroll a small parallax.
- **Paint-blob tree in this idiom.** Grow the tree's skeleton procedurally (space colonisation), emit stipple points along the branches with Poisson-disk or blue-noise density, and render them with the same two-tone palette.
- **Mapping to the user's subject.** The henry.codes skyline already reads like a forest of vertical forms. Replace the towers with grass blades, flower stems and telephone poles, and keep the "dense dark ground dissolving into scattered points toward a white sky" gradient. That gradient is the visual signature the user pointed to.

### Gaps
- I don't know how the stippled PNG was originally generated: a point-cloud render, a 3D scene, or a photo run through a Photoshop filter. The XMP shows only that Photoshop exported it, and no write-up was found. The best path is to ask the author.
- The live URL of the Dappled forest concept is not confirmed.
- The Igloo Inc. description and the visual quality of the Arbor recreation were not independently verified.

## Which websites already achieve a painterly / anime-background / ink-garden look well?

### Takeaway
Few personal sites hit this exact look. The strongest verified references are:
- **Susurrus**: a full-site Kuwahara watercolour world, documented on Codrops.
- **Messenger** by Abeto: a stylised anime-ish tiny planet.
- **Jesse Zhou's portfolio**: an anime-styled 3D ramen shop.
- **Maxime Heckel's painterly-shaders post**: interactive demos.
- **Paper Shaders**: ready-made water and liquid shaders.
- **Evan Wallace's WebGL Water**, **jQuery.ripples** and **PavelDoGreat's fluid simulation**: page-wide ripple and fluid references.

### Cited findings

**Verified websites (loaded with HTTP 200 in this session)**

1. **Susurrus.** A WebGL portfolio built as a "cozy watercolor world". The entire visual style rests on a simplified Kuwahara post-process, used as the only post-processing pass with custom shader "cheats" on top. The stack is React Three Fiber, ScrollControls and react-howler (sound). — [Codrops case study, 2026-04-24](https://tympanus.net/codrops/2026/04/24/susurrus-crafting-a-cozy-watercolor-world-with-three-js-and-shaders/) (403 here; content confirmed through the [Engineered.at mirror](https://engineered.at/articles/susurrus-crafting-a-cozy-watercolor-world-with-three-js-and-shaders) and the search snippet)
   - **Warning:** the live URL is not confirmed. `susurrus.world` loads, but it is a clothing shop ("Selected garments Worldwide Shipping"), not this project. Get the real link from the Codrops article.
2. **Maxime Heckel, "On Crafting Painterly Shaders".** A personal blog post with interactive widgets and a final combined demo covering:
   - Kuwahara, the Papari circular 8-sector variant, and anisotropic Kuwahara (structure tensor through Sobel).
   - A watercolour finishing pass: 16-level quantisation, colour interpolation, a saturation boost and ACES tone mapping.
   - A paper texture overlay.

   Built with R3F and pmndrs `postprocessing` custom `Pass` classes. — [blog.maximeheckel.com](https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders) (200)
3. **Messenger (Abeto).** A stylised WebGL tiny-planet world with a soft anime look. — [messenger.abeto.co](https://messenger.abeto.co/) (200, title "Messenger"). The anime-adjacent description is my assessment.
4. **Jesse Zhou, "Jesse's Ramen".** A personal portfolio staged as an anime-styled 3D ramen shop. — [jesse-zhou.com](https://www.jesse-zhou.com/) (200, title "Jesse's Ramen"). The style description is my assessment.
5. **Paper Shaders.** Zero-dependency shaders: water, liquid metal, mesh gradients, grain and dithering. Usable as drop-in sky and water layers. — [shaders.paper.design](https://shaders.paper.design/) (200, title "Paper Shaders – Ultra-fast zero-dependency shaders")
6. **Evan Wallace, WebGL Water.** The classic real-time water: ripples on click, caustics, refraction. The canonical heightfield ripple reference. — [madebyevan.com/webgl-water](https://madebyevan.com/webgl-water/) (200)
7. **jQuery.ripples (sirxemic).** Turns any element's background image into an interactive WebGL water-ripple surface. This is the easiest way to get a "ripple over the whole page". — [demo page](https://sirxemic.github.io/jquery.ripples/) (200)
8. **OGL mouse flowmap example.** The cursor drags a fluid-like distortion across an image. — [oframe.github.io/ogl](https://oframe.github.io/ogl/examples/?src=mouse-flowmap.html) (200)
9. **PavelDoGreat, WebGL Fluid Simulation.** Navier–Stokes ink and dye in the browser. In monochrome it can serve as a "live ink/paint" base. — [demo](https://paveldogreat.github.io/WebGL-Fluid-Simulation/) (200)
10. **Frances Ng.** A personal site and blog with a Shinkai-style night-sky build (in Blender, not in the browser). — [franxyz.com](https://www.franxyz.com/) (200)

**Not verified here (could not load from the sandbox)**
- **Lingdong Huang's "Shan Shui" and "nonflowers".** Procedurally generated Chinese ink landscapes and flowers, rendered as SVG/canvas: the closest existing "ink garden" and generative-flowers reference. Their github.io URLs returned no response from this sandbox. Check them by hand at https://lingdong-.github.io/shan-shui-inf/ and https://lingdong-.github.io/nonflowers/ (project names from memory; NOT VERIFIED).

### Inferences
- I found no live site that combines a VN-style low-angle sky, flowers and wires with a painterly filter. That combination would be novel. Susurrus plus Heckel's write-up is the closest technical template.
- For the monochrome "live painting" request (a paint-blob tree with ripples over the page), the nearest references are:
  - Heckel's Kuwahara pass set to grayscale.
  - A full-screen ripple pass: Evan Wallace or jQuery.ripples, or a ping-pong heightfield shader.
  - Fluid dye from PavelDoGreat for paint drops.

### Gaps
- I could not identify the specific "monochrome tree of paint blobs with a water-ripple page" site the user may have in mind. Ask the user for the URL.
- Awwwards, Godly and Are.na were not searched within the tool budget.

## Which tutorials, shaders and libraries make a full-page water ripple, paint-blob tree, Kuwahara filter and generative flowers?

### Takeaway
The stack I recommend is three.js or OGL with a pmndrs `postprocessing` chain. Build it from these parts:
- A ping-pong heightfield ripple, or a flowmap, for the water.
- Kuwahara (Papari or anisotropic), quantisation and a paper texture for the paint.
- A threshold over blurred blobs (a metaball approach) for the paint-blob tree.
- Bloom and an overexposure curve for the VN sky.

### Cited findings
**Water ripple and displacement**
- Codrops, "Creating a Water-like Distortion Effect with Three.js" (2019). It draws circles on a canvas and uses the result to distort the scene, with no fluid simulation needed. — [Codrops](https://tympanus.net/codrops/2019/10/08/creating-a-water-like-distortion-effect-with-three-js/) (403 here; from search results)
- Codrops, "Mouse Flowmap Deformation with OGL" (2019). A flowmap stamp with falloff and dissipation parameters. — [Codrops](https://tympanus.net/codrops/2019/09/25/mouse-flowmap-deformation-with-ogl/) (403 here); the live OGL example loads (see above).
- Codrops, "How to Animate WebGL Shaders with GSAP: Ripples, Reveals, and Dynamic Blur Effects" (2025). A click-origin vertex ripple driven by a GSAP progress uniform. — [Codrops](https://tympanus.net/codrops/2025/10/08/how-to-animate-webgl-shaders-with-gsap-ripples-reveals-and-dynamic-blur-effects/) (403 here)
- Codrops, "Interactive WebGL Backgrounds: A Quick Guide to Bayer Dithering" (2025). It includes click ripples rendered through dithering, which suits a monochrome look. — [Codrops](https://tympanus.net/codrops/2025/07/30/interactive-webgl-backgrounds-a-quick-guide-to-bayer-dithering/) (403 here)
- Codrops, "Case Study: Akaru 2019". An oil-like flowmap effect with a mouse trail that steers the flow. — [Codrops](https://tympanus.net/codrops/2019/12/30/case-study-akaru-2019/) (403 here)
- A three.js GPU ripple simulation with mouse and touch input. — [midnight-syntax401/WATER-RIPPLE](https://github.com/midnight-syntax401/WATER-RIPPLE) (from search; GitHub not loaded here)
- Ripple CodePens by Martin Laxenaire (curtains.js author) and others. — [codepen.io/martinlaxenaire/pen/OJVKVYa](https://codepen.io/martinlaxenaire/pen/OJVKVYa); [codepen.io/Umut501/pen/JoGmRyB](https://codepen.io/Umut501/pen/JoGmRyB) (from search; not loaded)

**Kuwahara and painterly post-processing**
- Heckel's post is the best walkthrough: basic, Papari and anisotropic Kuwahara, plus the watercolour finish and paper texture. — [blog.maximeheckel.com](https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders)
- The source papers it cites: Papari et al. (circular sector kernel) and Kyprianidis/Kang (anisotropic Kuwahara). — via [Heckel](https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders)
- Codrops, "Sketchy Pencil Effect with Three.js Post-Processing". A template for writing a custom render pass. — [Codrops author page](https://tympanus.net/codrops/author/maya) (from search)
- A three.js forum thread, "Painterly shader with brush texture". — [discourse.threejs.org](https://discourse.threejs.org/t/painterly-shader-with-brush-texture-in-three-js/80770) (from search; not loaded)
- madblade/brush-renderer. A particle-based brush-stroke renderer in three.js, after Barbara Meier's "Painterly Rendering for Animation" (Disney). Suited to SDF and brush-stroke trees and flowers. — [GitHub](https://www.github.com/madblade/brush-renderer) (from search; GitHub not loaded here)

**Sky**
- takustaqu/atmosphere. One dependency-free WebGL1 fragment shader that renders sky, clouds, sun and stars from time and weather. A base for a low-angle sky. — [GitHub](https://github.com/takustaqu/atmosphere) (from search)
- A Shinkai-style dome recipe: Voronoi clouds plus a galaxy gradient. — [Frances Ng](https://www.franxyz.com/blog/2022/03/shinkai-makoto-style-night-sky-with-northern-lights/)

### Inferences
These implementation suggestions are standard techniques, not sourced in this session.
- **Paint-blob tree:**
  1. Grow an L-system or space-colonisation skeleton.
  2. Splat soft radial blobs along the branches into an offscreen render target.
  3. Threshold it with `smoothstep` (the metaball "goo" trick), then add grain and a Kuwahara pass.
  4. Animate it by adding blobs over time ("drops").
  - In 2D, an SVG `feGaussianBlur` with an `feColorMatrix` alpha threshold gives the same goo effect cheaply.
- **Full-page ripple over the DOM:**
  - Render the page background (sky, tree) in a single full-screen WebGL canvas.
  - Run a ping-pong heightfield simulation (two float render targets, a Laplacian update) and use its gradient to offset the UVs of the scene texture.
  - Real DOM text cannot be displaced by WebGL unless it is rasterised. Keep text crisp above the canvas, or render the headings as textures.
- **Generative flowers:**
  - Instanced stems with Bézier-curved quads and petal SDFs, swayed by wind noise in the vertex shader.
  - Keep them sparse (VN style): a few dozen stems in the foreground, out of focus through a depth-based blur.
- **VN sky grade:**
  - Bloom (pmndrs `BloomEffect`), then a lifted-blacks or overexposed tone curve, with optional chromatic aberration.
  - Pole and wire silhouettes as SVG or a texture layer in front of the sky, slightly blurred for depth.
- **Design-system note for this repo:** aphesis uses a "brush instead of solid shapes" rule (CLAUDE.md), which fits the Kuwahara or brush-stroke approach naturally.

### Gaps
- None of the Codrops pages or GitHub repos could be opened from this sandbox, so their current availability is unconfirmed.
- I found no dedicated Codrops tutorial for Kuwahara, metaball trees or generative flowers.
- Shadertoy examples were not checked: Shadertoy returns 403 here, and the anisotropic Kuwahara and ripple shaders there are unverified.
