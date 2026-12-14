CREATE TABLE IF NOT EXISTS center_cms (
 id INTEGER PRIMARY KEY CHECK (id = 1),
 revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
 content TEXT NOT NULL
);
INSERT OR IGNORE INTO center_cms (id, revision, content) VALUES (1, 0, '{"version":1,"rooms":{}}');
