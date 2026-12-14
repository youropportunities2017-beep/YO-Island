BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS smart_collections (
 id TEXT PRIMARY KEY,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 120),
 description TEXT NOT NULL CHECK(length(description)<=500),
 content_type TEXT NOT NULL,
 category_id TEXT REFERENCES taxonomy_terms(id) ON DELETE RESTRICT,
 query TEXT NOT NULL CHECK(length(query)<=120),
 match_mode TEXT NOT NULL CHECK(match_mode IN ('all','any')),
 enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
 version INTEGER NOT NULL CHECK(version>=1)
);
CREATE TABLE IF NOT EXISTS collection_tags (
 collection_id TEXT NOT NULL REFERENCES smart_collections(id) ON DELETE CASCADE,
 term_id TEXT NOT NULL REFERENCES taxonomy_terms(id) ON DELETE RESTRICT,
 PRIMARY KEY(collection_id,term_id)
);
PRAGMA user_version=3;
COMMIT;
