PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS content (
 id TEXT PRIMARY KEY,
 type TEXT NOT NULL CHECK(type IN ('opportunity','event','notice','partner','program','banner','staff','game','history')),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 120),
 body_text TEXT NOT NULL CHECK(length(body_text) <= 4000),
 locale TEXT NOT NULL CHECK(locale IN ('hy','en','ru')),
 status TEXT NOT NULL CHECK(status IN ('draft','published','archived')),
 version INTEGER NOT NULL CHECK(version >= 1),
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL,
 published_at TEXT
);
CREATE INDEX IF NOT EXISTS content_public_idx ON content(status,id);
CREATE TABLE IF NOT EXISTS revisions (
 content_id TEXT NOT NULL REFERENCES content(id),
 version INTEGER NOT NULL,
 action TEXT NOT NULL CHECK(action IN ('create','edit','publish','archive')),
 snapshot TEXT NOT NULL,
 created_at TEXT NOT NULL,
 PRIMARY KEY(content_id,version)
);
PRAGMA user_version = 1;
