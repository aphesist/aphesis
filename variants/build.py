"""Build the variants: aphes.ist with other worlds to put on.

  python3 variants/build.py                 # writes variants/dist/ (index.html and v/<id>.js, one file per world)
  python3 variants/build.py --sample        # the same, with example content in every section, for looking at it
  python3 variants/build.py --only hum,city # only some worlds (quicker while working on one)
  python3 variants/build.py --out DIR       # another place
  python3 variants/build.py --page FILE     # join the worlds to a page the site's build has just written (site/build.py does)
  anything else is handed to the site's own build (--local, --music-index URL, --content-api URL, NAME=REF...)

Nothing of the site is copied here. The page is made by site/build.py: the one beside this folder, or, on a branch that
has only the variants, the site branch's own, run on a `git archive` of it. This script then does two things to it:
  - it puts core/ between the runtime and the sections (core.css after the shell's stylesheet), and
  - it joins the shell to it at the places listed in HOOKS. Each must be found exactly once, or the build stops: if the
    shell changes under the variants, the build says where, instead of making a page that half works.
A world is themes/<id>/: theme.js, theme.css, icons/*.svg, assets/. It becomes one script, v/<id>.js, loaded when a
visitor asks for that world, with all it needs inside but its larger files (BESIDE), which go to v/<id>/ and are fetched
when they are used. The site's own theme loads none of them.
"""
import argparse, base64, hashlib, io, json, mimetypes, os, re, shutil, subprocess, sys, tarfile, tempfile

D = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(D)
sys.path.insert(0, D)

# the worlds, in the order the ring shows them (after the fog, which is the site as it is)
WORLDS = json.load(open(os.path.join(D, 'worlds.json'), encoding='utf-8'))


def git(*a, binary=False, env=None):
    out = subprocess.run(['git', '-C', REPO] + list(a), capture_output=True, check=True, env=env).stdout
    return out if binary else out.decode('utf-8')


def read(*p):
    return open(os.path.join(D, *p), encoding='utf-8').read()


def site_page(extra):
    """the page as the site builds it, without the worlds"""
    with tempfile.TemporaryDirectory(prefix='aph-variants-') as tmp:
        script, plain, env, ref = os.path.join(REPO, 'site', 'build.py'), ['--plain'], None, 'HEAD'
        if not os.path.exists(script):
            ref = 'origin/site' if '--local' not in extra else 'site'
            if ref != 'site':
                try:
                    git('fetch', '-q', 'origin', 'site')
                except subprocess.CalledProcessError:   # no network, or another build is fetching: the branch as it was last fetched
                    print('  the site branch could not be fetched now: building it as it was last seen')
            tarfile.open(fileobj=io.BytesIO(git('archive', ref, 'site', binary=True))).extractall(tmp, filter='data')
            script, plain = os.path.join(tmp, 'site', 'build.py'), []   # no variants/ beside it there: it makes the page alone
            env = dict(os.environ, GIT_DIR=os.path.abspath(os.path.join(REPO, git('rev-parse', '--git-common-dir').strip())))
        out = os.path.join(tmp, 'index.html')
        r = subprocess.run([sys.executable, script, '--out', out] + plain + extra, env=env, capture_output=True, text=True)
        if r.returncode:
            sys.exit('the site did not build:\n' + (r.stderr or r.stdout)[-2000:])
        return open(out, encoding='utf-8').read(), git('rev-parse', '--short', ref).strip()


# ---------- where the shell is joined to the variants: (what is there, what stands there instead) ----------
HOOKS = [
    # the passages of the world on show are typed with the site's own
    ("function pick() { let i; do { i = Math.floor(Math.random() * PASSAGES.length); } while (PASSAGES.length > 1 && i === pIdx); pIdx = i; return PASSAGES[i]; }",
     "function pick() { const P = APHV.passages(PASSAGES); let i; do { i = Math.floor(Math.random() * P.length); } while (P.length > 1 && i === pIdx); pIdx = i; return P[i]; }"),
    # what the core and the worlds say on <html> (classes that begin with v-, and the data a world names in its `marks`) is nobody's section's: a section that is left would take it along,
    # and put it back as it was then when one returns
    ("filter((c) => !ctx.rootClasses.has(c) && !KEEP_CLASSES.includes(c))", "filter((c) => !ctx.rootClasses.has(c) && !KEEP_CLASSES.includes(c) && !/^v-/.test(c))"),
    ("if (!ctx.rootData.includes(k) && k !== 'theme' && k !== 'sec')", "if (!ctx.rootData.includes(k) && k !== 'theme' && k !== 'sec' && !APHV.own(k))"),
    # and no more is what the core puts on the page (its ids begin with v-): the layer in front of the φ comes with its world, which may be while a section is open, and the section took it along when it was left.
    # A section's own tooltip is not taken for one of its nodes: it is noted, so that it goes when the section is let go for another world
    ("n !== host && !n.id?.startsWith('aph-')", "(!n.classList.contains('aph-tip') || n.classList.length < 2 || !(c.tips = c.tips || []).push(n)) && n !== host && !/^(aph|v)-/.test(n.id)"),
    # one frame for the page: the world is drawn after the doors are placed (and the next frame is asked for first, so that a world that fails cannot stop the page)
    ("  placeInscription();\n  requestAnimationFrame(loop);\n}",
     "  placeInscription();\n  requestAnimationFrame(loop);\n  APHV.frame(now, dt);\n}"),
    # in a world the doors are placed as often as there is a way for them to go, however fast the screen is
    ("  const at = spin + ' ' + vw", "  const at = APHV.spun(spin) + ' ' + vw"),
    # the fog's calm zones are measured only for the fog; a world measures what it needs at the same moment, before anything is written
    ("  fog.zones(zones(dt));\n", "  if (APHV.T) APHV.read(now); else fog.zones(zones(dt));\n"),
    # in a world the φ is carried between the middle and the corner, not inked again on each frame, and may keep its tremble as a film
    ("function placeSeal(c) { sealBox = c; const e", "function placeSeal(c) { sealBox = c; if (APHV.seal(c)) return; const e"),
    ("function paint(st) { $('aph-ink').setAttribute('d', caminho(geometria(st))); }", "function paint(st) { APHV.ink(() => $('aph-ink').setAttribute('d', caminho(geometria(st)))); }"),
    ("setInterval(() => { if (!document.hidden) $('aph-turb')", "setInterval(() => { if (!document.hidden && APHV.boils()) $('aph-turb')"),
    # a world may say its colours on the body, when they move with its own clock (said on the root they would have every element of the page looked at again): whoever draws with one of
    # them asks the body, which has the root's where no world says otherwise
    ("color = getComputedStyle(root).getPropertyValue('--accent').trim() || '#ab0d19';", "color = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#ab0d19';"),
    ("g.fillStyle = getComputedStyle(D.documentElement).getPropertyValue('--seal').trim() || '#ab0d19';", "g.fillStyle = getComputedStyle(D.body).getPropertyValue('--seal').trim() || '#ab0d19';"),
    # a section first opened on a world that is still being made waits for it: its pictures are that world's to make
    ("  const n = pendingMount; pendingMount = null;\n", "  if (APHV.late(tryMount)) return;\n  const n = pendingMount; pendingMount = null;\n"),
    # the shell hands itself over before it opens
    ("/* ---------- opening ---------- */\n",
     """/* ---------- the variants (variants/core/core.js) ---------- */
APHV.attach({
  links, ring, host, centerBox, cornerBox, newPassage,
  get route() { return route === null ? '' : ROUTE[route] || route; }, get u() { return u; }, get sealBox() { return sealBox; },
  get spin() { return spin; }, set spin(v) { spin = v; }, get mounted() { return cur && (ROUTE[cur.name] || cur.name); },
  get gl() { return GL.some((g) => !g.c.isContextLost()); },
  phi: (k) => caminho(geometria(estadoT(k))),
  measure() { measured = false; },
  /* whatever takes a graphics context here takes it for the page, and not for the section that is open (which gives back what is its own when it is let go) */
  unowned(f) { const o = OWNER; OWNER = null; try { return f(); } finally { OWNER = o; } },
  /* once the owner's words have been read, or are given up: what the first section waits for as well */
  texts(f) { if (textsSettled) f(); else textsQueue.push(f); },
  /* another world: what is resting is let go (it is made anew when it is next entered), and the section on screen
     leaves and comes back as itself, at the same address, drawn by the world that is there now. `unseen`: the page is
     covered, and that happens at once */
  remount(unseen) {
    const let_go = (d) => {
      /* (the music's view hangs on the player, which plays on: it would be kept, and written anew with every note, as often as the world has changed) */
      const m = d.name === 'music' && window.AphesisMusic; if (m && m.view) try { m.view.unmount(); } catch (_) { /* gone */ }
      d.sims.forEach((st) => { try { st.s.destroy(); } catch (_) { /* gone */ } }); giveBack(d); (d.tips || []).forEach((n) => n.remove()); if (DORMANT[d.name] === d) delete DORMANT[d.name];
      for (let i = GL.length - 1; i >= 0; i--) if (GL[i].owner === d) GL.splice(i, 1);
    };
    Object.values(DORMANT).forEach((d) => { if (d !== cur && d !== leaving && d.dormant) let_go(d); });
    if (leaving) { const d = leaving; delete DORMANT[d.name]; setTimeout(() => let_go(d), 1100); }   /* one that is on its way out does not come back in its old clothes */
    const c = cur; if (!c) return;
    if (!unseen) { leave(); delete DORMANT[c.name]; setTimeout(() => let_go(c), 1100); requestMount(c.name, 0); return; }
    cur = null; c.active = false; c.leftAt = location.hash; c.pieces = []; c.sims.forEach((st) => { st.wasShown = st.want; st.wasRunning = st.running; try { st.s.hide(); } catch (_) { /* gone */ } });
    rest(c); delete DORMANT[c.name]; let_go(c); requestMount(c.name, 0);
  },
});

/* ---------- opening ---------- */
"""),
]


# Places where the shell or a section stops the page for longer than a frame, and need not: the same is made, only not all at once, or not twice. They hold for the site's own theme as
# well. Nothing depends on them: where the site has changed and one is not found any more, the build says so and leaves the page as it is. (what, [(old, new), ...]): all of it or none.
FASTER = [
    ('the eye at the gate: its 165 irises are drawn when each is first shown, not all of them on the way in', [(
        "for (var v = 0; v < EYE_VARIANTS; v++) irises[b][g].push(eyeIris(b, g, v, u, gk)); });",
        "for (var v = 0; v < EYE_VARIANTS; v++) (function (v) { var made; Object.defineProperty(irises[b][g], v, { enumerable: true, get: function () { return made || (made = eyeIris(b, g, v, u, gk)); } }); })(v); });")]),
    ('the forum: whether there is WebGL is known, and needs no canvas to try it on', [(
        "const HAS_GL = (() => { try { return !!document.createElement('canvas').getContext('webgl'); } catch (_) { return false; } })();",
        "const HAS_GL = APHV.drawn;")]),
    ("the forum's small pictures: the nine neighbours of a point are added up without looking each time whether they are there", [(
        "  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {\n    let s = 0, k = 0;\n",
        "  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {\n    const q = y * w + xx; if (y > 0 && y < h - 1 && xx > 0 && xx < w - 1) { b[q] = (g[q - w - 1] + g[q - w] + g[q - w + 1] + g[q - 1] + g[q] + g[q + 1] + g[q + w - 1] + g[q + w] + g[q + w + 1]) / 9; continue; }\n    let s = 0, k = 0;\n")]),
    ('the forum: in a world its small pictures are made a little in each frame, and not each in one go', [
        ("function prepare(img) {\n  const iw = img.naturalWidth", "function* prepare(img) {\n  const iw = img.naturalWidth"),
        ("  const b = new Float32Array(n);\n  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {\n", "  const b = new Float32Array(n); yield;\n  for (let y = 0; y < h; ++y % 64 || (yield)) for (let xx = 0; xx < w; xx++) {\n"),
        ("  for (let i = 0; i < n; i++) {\n    let t = Math.max(0, Math.min(1, ((g[i] + 0.6 * (g[i] - b[i])) - lo) / (hi - lo)));\n", "  yield; for (let i = 0; i < n; ++i % 32768 || (yield)) {\n    let t = Math.max(0, Math.min(1, ((g[i] + 0.6 * (g[i] - b[i])) - lo) / (hi - lo)));\n"),
        ("function stillSimulacrum(img, box, o = {}) {\n", "function* slowly(img, box, o = {}) {\n"),
        ("  x.drawImage(o.prepare ? prepare(img) : img, pad, pad, W - 2 * pad, H - 2 * pad);\n", "  x.drawImage(o.prepare ? yield* prepare(img) : img, pad, pad, W - 2 * pad, H - 2 * pad); yield;\n"),
        ("  for (let j = 0; j < H; j++) {\n    let run = -1;\n", "  for (let j = 0; j < H; j++) {\n    let run = -1; yield;\n"),
        ("return { image, stillSimulacrum };\n", "const stillSimulacrum = (...a) => { const g = slowly(...a); let r; do r = g.next(); while (!r.done); return r.value; };\n"
         "/* the place of one that is not made yet, as large as it will be: what stands under it need not give way when it comes */\n"
         "const place = (w, h, box, o) => { const c = A.cellPx(o.cell || 2, o.up1x), k = Math.min(box[0] / w, box[1] / h), W = Math.max(8, Math.round(w * k / c)) * c, H = Math.max(8, Math.round(h * k / c)) * c; return '<i style=\"display:block;max-width:100%;width:' + W.toFixed(2) + 'px;aspect-ratio:' + W.toFixed(2) + '/' + H.toFixed(2) + '\"></i>'; };\n"
         "return { image, slowly, place, stillSimulacrum };\n"),
        ('const { image, stillSimulacrum } = M["thumb.js"];\nconst { createComposer, T } = M["composer.js"];\n', 'const { image, slowly, place } = M["thumb.js"];\nconst { createComposer, T } = M["composer.js"];\n'),
        ("  image(pic.density).then((im) => {\n    el.innerHTML = stillSimulacrum(im, box, Object.assign(stillOptions(), { seed })).svg;\n",
         "  keep(el, pic.w, pic.h, box);\n"
         "  image(pic.density).then((im) => { keep(el, im.naturalWidth, im.naturalHeight, box); return APHV.slowly(slowly(im, box, Object.assign(stillOptions(), { seed }))); }).then((made) => {\n    el.innerHTML = made.svg;\n"),
        ("/* a still simulacrum into el, once its map has loaded; nothing shows before it is drawn */\n",
         "function keep(el, w, h, box) { if (APHV.T && w && h) el.innerHTML = place(w, h, box, stillOptions()); }\n/* a still simulacrum into el, once its map has loaded; nothing shows before it is drawn */\n"),
        ("else if (near) { pics.set(li, [t, seed]); near.observe(li); }", "else if (near) { keep(li.querySelector('.thumb'), t.image.w, t.image.h, [88, 88]); pics.set(li, [t, seed]); near.observe(li); }")]),
]

# What a section has come to and its address does not say: it goes with it into the next world (V.keep in core/core.js), and what comes in with a movement of its own is there already on a
# page that is still covered (V.fresh). As above, a place that is not found any more is left as it is.
STAYS = [
    ('the descent: whoever is in a chamber when the world changes is in it afterwards, and not before the door again', [
        ("  mark('door');\n  voice('door');\n  return { get state() { return state; }",
         "  mark('door');\n  voice('door');\n  if (APHV.keep('experimental', () => /^(opening|gathering|chamber)$/.test(state))) Promise.resolve().then(open);\n  return { get state() { return state; }"),
        ("    sound((S) => S.event('door'));\n", "    if (!APHV.fresh) sound((S) => S.event('door'));\n"),
        ("if (dur <= 0) { fn(dur); stopMain = null; kick(); if (done) done(); return; }", "if (dur <= 0 || APHV.fresh) { fn(dur); stopMain = null; kick(); if (done) done(); return; }"),
        ("stopTravel = travel(dur, (e) => { d = d0 + (target - d0) * e; fog.set({ density: d }); }, done);", "stopTravel = travel(APHV.fresh ? 0 : dur, (e) => { d = d0 + (target - d0) * e; fog.set({ density: d }); }, done);"),
        ("caption.classList.add('on'); }, 400);", "caption.classList.add('on'); }, APHV.fresh ? 0 : 400);")]),
    ('the wall: the lines that were on it are on it, as far on their way', [
        ("  let pool = [], queue = [], items = [], field = rect(), last = performance.now(), nextSpawn = 0, seed = 1;\n",
         "  let pool = [], queue = [], items = [], field = rect(), last = performance.now(), nextSpawn = 0, seed = 1;\n"
         "  let were = APHV.keep('wall', () => items.filter((it) => !it.gone).map((it) => ({ id: it.msg.id, z: it.z, w: it.w, h: it.h, x: it.x0, y: it.y0, vx: it.vx, vy: it.vy, sweep: it.sweep, hold: it.hold, age: it.age, phase: it.phase })));\n"),
        ("    let pos = null;\n    for (let i = 0; i < 24 && !pos; i++) {\n      const spanX",
         "    const o = opts.was; let pos = o ? { x: Math.max(field.left, Math.min(field.left + field.width - w, o.x + (o.w - w) / 2)), y: o.y + (o.h - h) / 2, sweep: o.sweep } : null;\n    for (let i = 0; i < 24 && !pos; i++) {\n      const spanX"),
        ("      held: 0, hover: false, focus: false, gone: false, s: seed++,\n    };\n",
         "      held: 0, hover: false, focus: false, gone: false, s: seed++,\n    };\n    if (o) for (const k of ['vx', 'vy', 'hold', 'age', 'phase']) it[k] = o[k];\n"),
        ("      queue = pool.filter((m) => m.mine).concat(pool.filter((m) => !m.mine).sort(() => rnd() - 0.5));\n    },\n",
         "      queue = pool.filter((m) => m.mine).concat(pool.filter((m) => !m.mine).sort(() => rnd() - 0.5));\n"
         "      if (were) for (const l of were) { const m = pool.find((q) => q.id === l.id); if (m) spawn(m, { z: l.z, hold: l.hold, was: l }); } were = null;\n    },\n")]),
    ("the site's own pictures: on a page that is still covered they are there at once, and nothing is heard of it", [
        ("cancel = tween(dur, function (e) { k = lerp(k0, target, e); }, done); }", "cancel = tween(window.APHV && APHV.fresh ? 60 : dur, function (e) { k = lerp(k0, target, e); }, done); }"),
        ("function cue(k) { if (o.sound !== false) Sound.event(k); }", "function cue(k) { if (o.sound !== false && !(window.APHV && APHV.fresh)) Sound.event(k); }")]),
]

# Faults of the site itself, in its own theme as well, that are mended here for as long as they are not mended there. As above.
MENDED = [
    ('the φ on its way to the middle or to the corner, while the window changes its size or a phone is turned: it goes to where that is now, and not to where it was', [
        ("let route = null, raf = null;\n", "let route = null, raf = null, goal = null, flying = false;\n"),
        ("const de = { ...sealBox }, para = centerBox(), u0 = u;\n    tween(first ? 1 : 1600, (k) => { const e = MJ(k); placeSeal(", "const de = { ...sealBox }, u0 = u; goal = centerBox(); flying = true;\n    tween(first ? 1 : 1600, (k) => { const e = MJ(k), para = goal; flying = k < 1; placeSeal("),
        ("const de = { ...sealBox }, para = cornerBox(), u0 = u;\n      tween(first ? 1 : 1800, (k) => { const e = MJ(k); placeSeal(", "const de = { ...sealBox }, u0 = u; goal = cornerBox(); flying = true;\n      tween(first ? 1 : 1800, (k) => { const e = MJ(k), para = goal; flying = k < 1; placeSeal("),
        ("addEventListener('resize', () => { if (route === '') placeSeal(centerBox()); else placeSeal(cornerBox()); });", "addEventListener('resize', () => { goal = route === '' ? centerBox() : cornerBox(); if (!flying) placeSeal(goal); });")]),
    ('the eye in the fog is a wave of five seconds, in which the words are white and take the opposite of the ground they lie on: a world that is chosen meanwhile waits for its end, and the wave hurries there', [
        ("t += Math.min(100, Math.max(0, now - last)); last = now;\n      var k = clamp(t / dur); SHIFT.p = MJ(k);",
         "t += Math.min(100, Math.max(0, now - last)) * (window.APHV && APHV.going ? 6 : 1); last = now;\n      var k = clamp(t / dur); SHIFT.p = MJ(k);")]),
    ('what its own entrance holds on the page (the title of the book; in some worlds much more), in browsers that let nothing fade that an animation still has: it is set down as it stands, and goes with the rest of its section, not from one frame to the next', [
        ("PROPS = ['transition', 'opacity', 'filter', 'translate'];", "PROPS = ['transition', 'opacity', 'filter', 'translate', 'transform', 'animation'];"),
        ("  const dur = '.72s ' + EASE;\n",
         "  const own = ['opacity', 'filter', 'transform'], held = ctx.pieces.map(({ el, was }) => {\n"
         "    const l = el.getAnimations ? el.getAnimations().filter((a) => a.animationName) : [], c = getComputedStyle(el); if (!l.length || !l.every((a) => isFinite(a.effect.getComputedTiming().activeDuration))) return null;\n"
         "    const of = [...new Set(l.flatMap((a) => a.effect.getKeyframes().flatMap(Object.keys)))].filter((p) => !/^(offset|computedOffset|easing|composite)$/.test(p)); return { el, was, c, now: own.map((p) => c[p]), of: of.map((p) => [p, c[p]]) };\n"
         "  }).filter(Boolean), set = (el, p, [v, pr]) => (v ? el.style.setProperty(p, v, pr) : el.style.removeProperty(p));\n"
         "  held.forEach(({ el, now }) => { own.forEach((p, i) => el.style.setProperty(p, now[i], 'important')); el.style.setProperty('animation', 'none', 'important'); });\n"
         "  held.filter(({ c, of }) => of.some(([p, v]) => c[p] !== v)).forEach(({ el, was }) => [...own, 'animation'].forEach((p) => set(el, p, was[PROPS.indexOf(p)])));\n"
         "  const dur = '.72s ' + EASE;\n")]),
    ('the book, when it is left before its entries and pictures have arrived: they were laid into a page that was no longer there, and the book was empty for the rest of the visit. They wait until one is back in it (the timers of a section that rests stand still)', [
        ("}).then((images) => {\n  if (!images) { closed(); return; }", "}).then((images) => new Promise((ok) => setTimeout(ok, 0, images))).then((images) => {\n  if (!images) { closed(); return; }")]),
]


def one(page, old, new, what):
    n = page.count(old)
    if n != 1:
        sys.exit(f'variants: {what} was found {n} times in the site\'s page, not once. the shell has changed: see HOOKS in variants/build.py')
    return page.replace(old, new)


MIME = {'.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.glb': 'application/octet-stream', '.bin': 'application/octet-stream', '.mp4': 'video/mp4', '.webm': 'video/webm', '.m4a': 'audio/mp4'}


def uri(path):
    ext = os.path.splitext(path)[1].lower()
    return 'data:' + (MIME.get(ext) or mimetypes.guess_type(path)[0] or 'application/octet-stream') + ';base64,' + base64.b64encode(open(path, 'rb').read()).decode('ascii')


def svg_icon(path):
    """an icon as the page wants it: no fixed size, no xml head, its ids its own"""
    s = open(path, encoding='utf-8').read()
    s = re.sub(r'<\?xml[^>]*\?>|<!DOCTYPE[^>]*>|<!--.*?-->', '', s, flags=re.S)
    name = re.sub(r'\W', '', os.path.splitext(os.path.basename(path))[0])
    s = re.sub(r'\bid="([^"]+)"', lambda m: f'id="v-{name}-{m.group(1)}"', s)
    s = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#v-{name}-{m.group(1)})', s)
    s = re.sub(r'(xlink:href|href)="#([^"]+)"', lambda m: f'{m.group(1)}="#v-{name}-{m.group(2)}"', s)
    head = re.search(r'<svg\b[^>]*>', s).group(0)
    clean = re.sub(r'\s(width|height|x|y|style|class|aria-hidden|focusable|role|aria-label)="[^"]*"', '', head)
    clean = clean[:-1].rstrip('/') + ' aria-hidden="true" focusable="false">'
    return re.sub(r'\s*\n\s*', ' ', s.replace(head, clean, 1)).strip()


def split(s, sep):
    """s cut at each `sep` that is in no bracket and no quotes"""
    out, depth, q, a = [], 0, '', ''
    for c in s:
        if q:
            q = '' if c == q else q
        elif c in '"\'':
            q = c
        elif c in '([':
            depth += 1
        elif c in ')]':
            depth -= 1
        elif c == sep and not depth:
            out.append(a); a = ''; continue
        a += c
    return out + [a]


def nest(css, root):
    """A theme's stylesheet is written nested, as if it all stood inside the world's own root rule (`&` is that root),
    and is laid flat here: older browsers read it, and no world can reach another."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    def body(i):
        """from just after a brace to its partner: (declarations, [(head, start, end)])"""
        decl, rules, a, q, par = [], [], i, '', 0
        while i < len(css):
            c = css[i]
            if q:
                q = '' if c == q else q
            elif c in '"\'':
                q = c
            elif c == '(':
                par += 1
            elif c == ')':
                par -= 1
            elif par:
                pass
            elif c == ';':
                decl.append(css[a:i].strip()); a = i + 1
            elif c == '{':
                head = css[a:i].strip(); d, r, j = body(i + 1); rules.append((head, d, r, i + 1, j)); i = j; a = j + 1
            elif c == '}':
                if css[a:i].strip():
                    decl.append(css[a:i].strip())
                return decl, rules, i
            i += 1
        return decl, rules, i
    def join(parents, head):
        out = []
        for h in split(head, ','):
            h = h.strip()
            for p in parents:
                out.append(h.replace('&', p) if '&' in h else p + ' ' + h)
        return out
    def flat(rules, parents):
        out = []
        for head, d, r, a, b in rules:
            if head.startswith(('@font-face', '@keyframes', '@property')):
                out.append(head + '{' + css[a:b].strip() + '}')
            elif head.startswith('@'):
                inner = ('' if not d else ','.join(parents) + '{' + ';'.join(d) + '}') + flat(r, parents)
                out.append(head + '{' + inner + '}')
            else:
                sel = join(parents, head)
                if d:
                    out.append(','.join(sel) + '{' + ';'.join(d) + '}')
                out.append(flat(r, sel))
        return '\n'.join(x for x in out if x)
    _, rules, _ = body(0)
    return re.sub(r'\s*\n\s*', '\n', flat(rules, [root]))


GAP = re.compile(r'(?:\s+|//[^\n]*|/\*.*?\*/)+', re.S)
WORD = re.compile(r"""'[^'\\\n]*(?:\\.[^'\\\n]*)*'|"[^"\\\n]*(?:\\.[^"\\\n]*)*"|\+\+|--|[\w$]+|.""", re.S)
TEXT = re.compile(r'[^`\\$]*(?:(?:\\.|\$(?!\{))[^`\\$]*)*', re.S)   # in backquotes: to their end, or to the next ${
PATTERN = re.compile(r'/(?:[^/\\\[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+/[a-z]*')
WAITS = set('return typeof case in of delete void throw new else do yield await'.split())   # a / after one of these begins a pattern


def lean(js):
    """a script as it is served: without its comments and its indents, a tenth to a sixth less to send. What stands in quotes and
    backquotes is not touched, and every end of a line stays one, so that it is the same program."""
    out, i, last, deep = [], 0, '', []   # last: the word or sign before; deep: for every ${ } we are in, how many braces are open there
    while i < len(js):
        c, m = js[i], GAP.match(js, i)
        if m:
            out.append('\n' if '\n' in m.group(0) else ' '); i = m.end(); continue
        if c == '`' or (c == '}' and deep and not deep[-1]):
            if c == '}':
                deep.pop()
            j, last = TEXT.match(js, i + 1).end() + 1, '`'
            if js.startswith('${', j - 1):
                deep.append(0); j, last = j + 1, '('
        elif c == '/' and (last in WAITS or not re.match(r"""[\w$)\]`'"]|\+\+|--""", last)) and (m := PATTERN.match(js, i)):
            j, last = m.end(), ')'
        else:
            last = WORD.match(js, i).group(0); j = i + len(last)
            if deep and c in '{}':
                deep[-1] += 1 if c == '{' else -1
        out.append(js[i:j]); i = j
    return ''.join(out)


BESIDE = 24 * 1024   # a file larger than this is not written into the script (fonts are: a page must not be set twice)


def world(w):
    """themes/<id>/ as one script, and the files that go beside it: {name: path}"""
    T = os.path.join(D, 'themes', w)
    beside = {}
    def place(rel):
        """where the page finds a file of the world: inside the script, or `@@/<id>/<name>`, @@ being the folder of the scripts"""
        path = os.path.join(T, rel)
        if os.path.getsize(path) <= BESIDE or path.endswith('.woff2'):
            return uri(path)
        name = re.sub(r'^assets/', '', os.path.normpath(rel).replace(os.sep, '/')).replace('../', '').replace('/', '-')
        beside[name] = path
        return '@@/' + w + '/' + name + '?' + hashlib.sha1(open(path, 'rb').read()).hexdigest()[:8]
    css = nest(open(os.path.join(T, 'theme.css'), encoding='utf-8').read(), f':root[data-variant="{w}"]')
    css = re.sub(r'url\(asset:([^)]+)\)', lambda m: 'url(' + place(m.group(1)) + ')', css)
    icons = {os.path.splitext(f)[0]: svg_icon(os.path.join(T, 'icons', f)) for f in sorted(os.listdir(os.path.join(T, 'icons'))) if f.endswith('.svg')} if os.path.isdir(os.path.join(T, 'icons')) else {}
    js = ''
    for f in sorted(f for f in os.listdir(T) if f.endswith('.js') and f != 'theme.js'):
        js += open(os.path.join(T, f), encoding='utf-8').read() + '\n'
    js += open(os.path.join(T, 'theme.js'), encoding='utf-8').read()
    assets = {}
    def asset(m):
        assets[m.group(1)] = place('assets/' + m.group(1))
        return 'ASSETS[' + json.dumps(m.group(1)) + ']'
    js = re.sub(r"asset\('([^']+)'\)", asset, js)
    shared = re.findall(r'/\* uses: ([\w./, -]+) \*/', js)
    pre = ''.join(read('core', 'kit', k.strip() + '.js') + '\n' for line in shared for k in line.split(','))
    text = lambda v: json.dumps(v, ensure_ascii=False)
    out = (f'/* aphes.ist variants: {w} */\n(function () {{\n"use strict";\n'
           'const V = window.APHV, A = V.A, U = V.u, S = V.S, BASE = String(window.APH_VBASE || "v/").replace(/[/]$/, "");\n'
           f'const CSS = {text(css)}.split("@@/").join(BASE + "/");\nconst ICONS = {text(icons)};\nconst ASSETS = {json.dumps(assets)};\n'
           'for (const k in ASSETS) ASSETS[k] = ASSETS[k].replace(/^@@/, BASE);\n' + lean(pre + js) + '\n})();\n')
    r = subprocess.run(['node', '--check', '--input-type=commonjs', '-'], input=out, capture_output=True, text=True)
    if r.returncode:
        sys.exit(f'{w}: does not parse:\n' + r.stderr.strip()[:1500])
    return out, beside


def main():
    ap = argparse.ArgumentParser(add_help=True)
    ap.add_argument('--out', default='')
    ap.add_argument('--page', default='', help="a page the site's build has written: the worlds are joined to it where it is")
    ap.add_argument('--only', default='')
    ap.add_argument('--sample', action='store_true')
    ap.add_argument('--worlds-only', action='store_true', help='rebuild v/*.js and leave the page as it is')
    a, extra = ap.parse_known_args()
    a.out = a.out or (os.path.dirname(os.path.abspath(a.page)) if a.page else os.path.join(D, 'dist'))
    if a.page and extra:
        sys.exit(f'variants: {extra[0]} is for the site\'s build, and --page is already built')
    os.makedirs(os.path.join(a.out, 'v'), exist_ok=True)
    have = [w for w in WORLDS if os.path.exists(os.path.join(D, 'themes', w['id'], 'theme.js'))]
    build = [w for w in have if not a.only or w['id'] in a.only.split(',')]
    at = {}   # a mark of what is in each script, for its address
    for w in build:
        js, beside = world(w['id'])
        at[w['id']] = hashlib.sha1(js.encode()).hexdigest()[:8]
        open(os.path.join(a.out, 'v', w['id'] + '.js'), 'w', encoding='utf-8').write(js)
        for name, path in beside.items():
            os.makedirs(os.path.join(a.out, 'v', w['id']), exist_ok=True)
            shutil.copyfile(path, os.path.join(a.out, 'v', w['id'], name))
        print(f'  v/{w["id"]}.js {len(js.encode()) // 1024} KB' + (f' and {len(beside)} files, {sum(os.path.getsize(p) for p in beside.values()) // 1024} KB' if beside else ''))
    open(os.path.join(a.out, 'v', 'perf.js'), 'w', encoding='utf-8').write(lean(read('core', 'perf.js')))   # asked for with ?perf only
    if a.worlds_only:
        return
    if a.sample and '--content-api' not in extra:
        extra += ['--content-api', 'https://content-api.aphes.ist']   # answered in the page by sample.js: nothing is asked of it
    if a.sample and '--music-index' not in extra:
        extra += ['--music-index', 'sample/music/index.json']
    page, commit = (open(a.page, encoding='utf-8').read(), '') if a.page else site_page(extra)
    for i, (old, new) in enumerate(HOOKS):
        page = one(page, old, new, f'hook {i + 1}')
    for what, pairs in FASTER + STAYS + MENDED:
        if all(page.count(old) == 1 for old, _ in pairs):
            for old, new in pairs:
                page = page.replace(old, new)
        else:
            print(f'variants: not found in the site\'s page, which is left as it is there ({what})', file=sys.stderr)
    page = one(page, '</style>\n<style data-sec="book"', '</style>\n<style data-variants>\n' + read('core', 'core.css') + '</style>\n<style data-sec="book"', 'the end of the shell\'s stylesheet')
    chips = [dict(id=w['id'], at=at.get(w['id'], ''), name=w['name'], gl=w['gl'], lang=w.get('lang', 'la'), chip=uri(os.path.join(D, 'themes', w['id'], 'chip.webp')) if os.path.exists(os.path.join(D, 'themes', w['id'], 'chip.webp')) else '') for w in have]
    head = 'window.APH_VARIANTS=' + json.dumps(chips, ensure_ascii=False) + ';'
    core = '<script>\n' + head + '\n' + lean(read('core', 'core.js') + read('core', 'plate.js') + read('core', 'portrait.js') + read('core', 'hint.js') + read('core', 'sound.js')) + '</script>\n<script>if(APHV.pending)document.write(\'<script src="\'+APHV.script(APHV.pending)+\'"><\\/script>\')</script>\n'
    if a.sample:
        import sample
        core = '<script>\n' + sample.script(git) + '</script>\n' + core
        sample.music(git, os.path.join(a.out, 'sample', 'music'))
    page = one(page, '<script>\n/* the sections: each script in a function of its own', core + '<script>\n/* the sections: each script in a function of its own', 'the sections\' script')
    out = a.page or os.path.join(a.out, 'index.html')
    open(out, 'w', encoding='utf-8').write(page)
    print(f'{out} {len(page.encode()) // 1024} KB, {len(have)} worlds' + (f' (site @ {commit}{", with example content" if a.sample else ""})' if commit else ''))


if __name__ == '__main__':
    main()
