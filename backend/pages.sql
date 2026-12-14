BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS dynamic_pages (
 id TEXT PRIMARY KEY,
 slug TEXT NOT NULL UNIQUE,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 120),
 intro TEXT NOT NULL CHECK(length(intro)<=1000),
 enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
 version INTEGER NOT NULL CHECK(version>=1)
);
CREATE TABLE IF NOT EXISTS page_collections (
 page_id TEXT NOT NULL REFERENCES dynamic_pages(id) ON DELETE CASCADE,
 collection_id TEXT NOT NULL REFERENCES smart_collections(id) ON DELETE RESTRICT,
 position INTEGER NOT NULL CHECK(position>=0),
 PRIMARY KEY(page_id,collection_id),
 UNIQUE(page_id,position)
);
PRAGMA user_version=4;
COMMIT;
