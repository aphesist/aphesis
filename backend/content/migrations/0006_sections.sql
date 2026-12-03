-- the garden's pages (me.aphes.ist: nomen, opera, scribe), each an ordered list of sections the owner edits from its
-- desk. They replace the two lists of 0005, projects and studies, which held one part of one page each: a section is
-- words, a list, rows (a label and its text) or photos (by their ids), with a heading, and its body is a JSON object of
-- the fields its kind has, checked and written again by the Worker (src/model.rs). Drafts until published, and the
-- public API serves published ones only, by page, then position.
-- Dropping a table drops its indexes too.
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS studies;

CREATE TABLE sections (
  id TEXT PRIMARY KEY,
  page TEXT NOT NULL,
  kind TEXT NOT NULL,
  heading TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '{}',
  position INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX sections_by_page ON sections (published, page, position, id);
