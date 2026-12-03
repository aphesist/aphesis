-- the garden's own lists (me.aphes.ist), written from its desk: its works (opera), apart from aphes.ist's works, which
-- carry a picture and much more, and its education (studia). Its awards are the awards. Drafts until published, and
-- the public API serves published ones only, in their order.
-- A project is a name, its tag (where it stands: live, in progress...), its line, and two optional addresses: the work
-- itself and its source. A study is a title and a short note (where, when).
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT '',
  line TEXT NOT NULL DEFAULT '',
  href TEXT NOT NULL DEFAULT '',
  repo TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX projects_by_position ON projects (published, position, id);

CREATE TABLE studies (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX studies_by_position ON studies (published, position, id);
