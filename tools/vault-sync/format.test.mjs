import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  decide, entryFromFile, entryFromRemote, fileName, fmtValue, parseFile, renderFile, requestBody, splitNotes,
} from './format.mjs';

const post = {
  slug: 'a-first-post', title: 'a first post: with a colon', summary: 'short', stage: 'albedo', date: '2026-12-03',
  body: 'Some text.\n\n> quoted', notes: [{ id: 'one', text: 'a note' }], figures: [], example: false, published: false,
};

test('a post file reads back as the entry it was written from', () => {
  const text = renderFile('posts', post);
  assert.match(text, /^---\n/);
  assert.match(text, /^title: "a first post: with a colon"$/m);
  assert.match(text, /^date: "2026-12-03"$/m);
  assert.match(text, /^\[\^one\]: a note$/m);
  const back = entryFromFile('posts', text);
  assert.equal(back.title, post.title);
  assert.equal(back.body, post.body);
  assert.deepEqual(back.notes, post.notes);
  assert.equal(back.published, false);
});

test('footnote lines are the notes, wherever they sit in the body', () => {
  const s = splitNotes('Text[^a].\n[^a]: first\nmore text\n');
  assert.deepEqual(s.notes, [{ id: 'a', text: 'first' }]);
  assert.equal(s.body, 'Text[^a].\nmore text');
});

test('plain values stay plain; numbers, dates and booleans are typed', () => {
  assert.equal(fmtValue('albedo'), 'albedo');
  assert.equal(fmtValue('2026'), '"2026"');
  assert.equal(fmtValue(true), 'true');
  assert.equal(fmtValue('a: b'), '"a: b"');
  const { meta } = parseFile('---\nyear: "1990"\nposition: 3\nexample: false\n---\n');
  assert.deepEqual(meta, { year: '1990', position: 3, example: false });
});

test('a file without front matter is refused', () => {
  assert.throws(() => parseFile('no front matter here'), /front matter/);
});

test('a book entry keeps its paragraphs and its adjust and picture', () => {
  const book = {
    slug: 'a-book', title: 'a book', author: 'someone', year: '1990', caption: 'a map', quote: '', quote_lang: '',
    quote_en: '', position: 2, example: false, published: true,
    picture: { key: 'm/0123456789abcdef01234567.png', w: 800, h: 600 }, adjust: { gain: 1.5, crop: [0, 0, 10, 10] },
    body: 'first paragraph\nkept line\n\nsecond',
  };
  const back = entryFromFile('books', renderFile('books', book));
  assert.deepEqual(back, book);
  const req = requestBody('books', back);
  assert.equal(req.note, book.body);
  assert.equal('published' in req, false);
});

test('a remote book note array becomes the body, paragraphs joined by a blank line', () => {
  const s = entryFromRemote('books', { slug: 'x', title: 't', note: ['one', 'two'], picture: { key: '', w: 0, h: 0 }, adjust: {} });
  assert.equal(s.body, 'one\n\ntwo');
});

test('the site’s figures and urls compare as their keys only', () => {
  const remote = entryFromRemote('posts', {
    ...post, notes: [], figures: [{ name: 'f', key: 'm/x.png', w: 1, h: 1, url: 'https://x/media/m/x.png' }],
  });
  assert.deepEqual(remote.figures, [{ name: 'f', key: 'm/x.png', w: 1, h: 1 }]);
});

test('notes: one line, filed by their address', () => {
  const note = { id: '2026-12-03-2', date: '2026-12-03', published: false, body: 'a\nb' };
  assert.equal(fileName('notes', note), '2026-12-03-2.md');
  assert.equal(requestBody('notes', note).text, 'a\nb');
});

const base = { title: 'old' };
const mine = { title: 'mine' };
const site = { title: 'site' };

test('one side changed: that change goes to the other side', () => {
  assert.equal(decide({ local: mine, base, remote: base }), 'push');
  assert.equal(decide({ local: base, base, remote: site }), 'pull');
  assert.equal(decide({ local: base, base, remote: base }), 'none');
});

test('both sides changed to different things: a conflict, never an overwrite', () => {
  assert.equal(decide({ local: mine, base, remote: site }), 'conflict');
  assert.equal(decide({ local: mine, base, remote: mine }), 'adopt');
});

test('new files are created, new site entries pulled, never synced twice', () => {
  assert.equal(decide({ local: mine, base: null, remote: null }), 'create');
  assert.equal(decide({ local: null, base: null, remote: site }), 'pull');
  assert.equal(decide({ local: mine, base: null, remote: site }), 'conflict');
});

test('a deleted file is restored, not deleted on the site, unless asked', () => {
  assert.equal(decide({ local: null, base, remote: base }), 'restore');
  assert.equal(decide({ local: null, base, remote: base, deleteRemote: true }), 'delete-remote');
  assert.equal(decide({ local: null, base, remote: site, deleteRemote: true }), 'restore');
});

test('an entry the site removed moves its file away, unless the file changed here', () => {
  assert.equal(decide({ local: base, base, remote: null }), 'site-deleted');
  assert.equal(decide({ local: mine, base, remote: null }), 'conflict');
  assert.equal(decide({ local: null, base, remote: null }), 'forget');
});
