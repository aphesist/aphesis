/* flight: the only colours of this world. Look at a flash and shut it off: the eye goes on seeing it, white at first, then
   yellow-green, blue-green, blue, violet, a last dull rose, and dark. (Goethe wrote the order down in 1810, Purkinje after
   him; they called it the flight of colours.) So here silver is what is there, and a colour is what is no longer there: which
   colour says how long it has been gone. One clock runs for the letter; everything else that ages, a line on the wall, a
   post, the played part of a track, the stroke of the pointer, is somewhere on the same scale.

   A place on the scale is a number from 0 (now) to 7 (what never quite goes: a deep blue-violet). */
const FLIGHT = [
  /* as light on the sheet      as a mark   as small text   the same two on the negative (what is dense there)   as ink on a light sheet */
  [[1.60, 1.58, 1.50], '#ffffff', '#ffffff', '#060405', '#060405', '#17181c'],
  [[0.78, 1.08, 0.13], '#cbee3a', '#d6f266', '#260a4a', '#1a0533', '#364200'],
  [[0.04, 0.88, 0.50], '#19cf9d', '#57e0b8', '#46081c', '#29030e', '#004735'],
  [[0.03, 0.30, 1.35], '#2f7bff', '#82b2ff', '#2f2200', '#181000', '#073690'],
  [[0.34, 0.09, 1.30], '#8447ff', '#bb9aff', '#10300f', '#051504', '#491c9e'],
  [[0.60, 0.12, 0.30], '#b9587a', '#dd97ae', '#04302f', '#011514', '#6e203d'],
  [[0.10, 0.03, 0.09], '#6d5068', '#b7a0b0', '#4c2410', '#200c05', '#4c3347'],
  [[0.15, 0.09, 1.02], '#5a4bf2', '#a59fff', '#10192c', '#0a111f', '#2f22ab'],
];
/* seconds since the flash, and where on the scale that is; in between, by thirds: it goes in steps */
const COOLING = [[0, 0], [0.7, 0], [3, 1], [6.5, 2], [12, 3], [19, 4], [26, 5], [31, 6], [36, 7]];
const phaseAt = (t) => { if (t >= 36) return 7; if (t <= 0) return 0; let i = 1; while (COOLING[i][0] < t) i++; const [a, p] = COOLING[i - 1], [b, q] = COOLING[i]; return p + (q - p) * (t - a) / (b - a); };
const secondsOf = (p) => { for (let i = 1; i < COOLING.length; i++) if (COOLING[i][1] >= p && COOLING[i][1] > COOLING[i - 1][1]) { const [a, u] = COOLING[i - 1], [b, v] = COOLING[i]; return a + (b - a) * (p - u) / (v - u); } return 36; };
const between = (p) => { const q = U.clamp(p, 0, 7), i = Math.min(6, Math.floor(q)); return [i, q - i]; };
const lightOf = (p) => { const [i, f] = between(p); return U.mix(FLIGHT[i][0], FLIGHT[i + 1][0], f); };
/* k: 1 a mark, 2 small text */
const colourOf = (p, k, shut) => { const [i, f] = between(p), c = (k || 1) + (shut ? 2 : 0); return U.mix(U.rgb(FLIGHT[i][c]), U.rgb(FLIGHT[i + 1][c]), f); };
/* how long ago something was, in days, as a place on the scale: minutes are still white, a year is what never quite goes */
const coolness = (days) => U.clamp(1.15 * Math.log2(1 + Math.max(0, days) * 6), 0, 7);

/* the same scale for the sheet's shaders */
FILM.common += 'vec3 flight(float p){p=clamp(p,0.,7.);vec3 c=' + FLIGHT.map(([l], i) => { const v = 'vec3(' + l.map((x) => x.toFixed(3)).join(',') + ')'; return i ? 'c=mix(c,' + v + ',clamp(p-' + (i - 1) + '.,0.,1.));' : v + ';'; }).join('') + 'return c;}\n';

/* CALM is a sheet that stands still: every movement is already over, nothing blinks, nothing is cut to. HOLD is the same
   when time is held for a picture */
const CALM = V.calm, HOLD = V.hold || CALM;
/* and behind the cover of a change of worlds nothing begins: what a screen does when it is opened has been done there */
const stands = () => HOLD || V.fresh;

/* the letter's clock. `flash(p)` starts it, from white or from further on; `tick` moves the page's colours when a step is due. They are said on the
   body and not on the root: what changes there goes through every element of the page, whatever is said again further down. The ring has colours of
   its own that stand (theme.css), so the small shapes in the drawings on its doors are not gone through, and what does show the clock in a door is
   told by itself: what is written there, the line round it, and piece by piece what is `burnt` in its drawing. The doors outlive the world where it
   is made a second time, after its context was lost, and so does this list */
const hex = (c) => '#' + c.map((v) => Math.round(U.clamp(v) * 255).toString(16).padStart(2, '0')).join('');
const SAID = ['--accent', '--rubedo', '--seal', '--accent-text', '--rubedo-text', '--accent-ink'];
const clock = {
  at: -1e9, p: 7, said: '', shut: false, doors: [],
  dye(d) { const c = hex(colourOf(this.p, 1, this.shut)); d.burnt.forEach((e) => { e.style[e.classList.contains('bl') ? 'stroke' : 'fill'] = c; }); return c; },
  /* a door is dressed, which is before the world has seen its first frame */
  door(a, i) { this.shut = document.documentElement.classList.contains('is-dark'); this.dye(this.doors[i] = { a, tx: a.querySelector('.tx'), burnt: [...a.querySelectorAll('.ico .b,.ico .bl')], drawings: [...a.querySelectorAll('.ico .k')] }); },
  flash(t, from) { const s = secondsOf(from || 0); if (t - this.at > s) this.at = t - s; },
  now(t) { const q = V.q.get('flight'); return q !== null ? +q : V.hold ? 7 : Math.round(phaseAt(t - this.at) * 3) / 3; },
  /* where it was, `s` seconds ago */
  then(t, s) { const q = V.q.get('flight'); return q !== null ? (secondsOf(+q) < s ? 7 : phaseAt(secondsOf(+q) - s)) : V.hold ? 7 : t - s < this.at ? 7 : phaseAt(t - s - this.at); },
  tick(t, shut) {
    this.p = this.now(t); const k = this.p.toFixed(2) + (shut ? 'x' : ''); if (k === this.said) return false; this.said = k; this.shut = shut;
    const m = hex(colourOf(this.p, 1, shut)), w = hex(colourOf(this.p, 2, shut)), c = [m, m, m, w, w, hex(colourOf(this.p, 5, false))], say = (e) => SAID.forEach((n, i) => e.style.setProperty(n, c[i]));
    say(document.body); this.doors.forEach((d) => { say(d.tx); d.a.style.outlineColor = this.dye(d); }); return true;
  },
  end() { this.said = ''; [document.body, ...this.doors.map((d) => d.tx)].forEach((e) => SAID.forEach((n) => e.style.removeProperty(n))); this.doors.forEach((d) => { d.a.style.outlineColor = ''; }); },
};
