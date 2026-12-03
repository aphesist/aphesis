-- the garden (me.aphes.ist): its notes (folia), the photos beside the about text (imagines) and the songs of its
-- music menu (carmina). All three are drafts until published, and the public API serves published ones only.
-- A note is a date and a few lines; its id is its address in the garden (#notes/<id>): the date, with -2, -3 for a
-- second or third note on the same day. A photo is a print the desk developed in the browser and uploaded through
-- /v1/admin/media (a media key and its size), with its words for those who cannot see it. A song is a track of the
-- phonotheca (music.aphes.ist): its id there, its title and artist, and the path of its stream in that bucket.
CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  text TEXT NOT NULL,
  published INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX notes_by_date ON notes (published, date, id);

CREATE TABLE photos (
  id TEXT PRIMARY KEY,
  picture TEXT NOT NULL,
  picture_w INTEGER NOT NULL DEFAULT 0,
  picture_h INTEGER NOT NULL DEFAULT 0,
  alt TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX photos_by_position ON photos (published, position, id);

CREATE TABLE songs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  artist TEXT NOT NULL DEFAULT '',
  src TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX songs_by_position ON songs (published, position, id);
