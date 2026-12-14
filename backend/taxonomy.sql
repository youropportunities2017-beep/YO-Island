BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS taxonomy_terms (
 id TEXT PRIMARY KEY,
 kind TEXT NOT NULL CHECK(kind IN ('category','tag')),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 80),
 title_key TEXT NOT NULL,
 parent_id TEXT REFERENCES taxonomy_terms(id) ON DELETE RESTRICT,
 version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
 CHECK(kind='category' OR parent_id IS NULL)
);
CREATE UNIQUE INDEX IF NOT EXISTS taxonomy_names ON taxonomy_terms(kind,coalesce(parent_id,''),title_key);
CREATE TABLE IF NOT EXISTS content_categories (
 content_id TEXT PRIMARY KEY REFERENCES content(id) ON DELETE CASCADE,
 term_id TEXT NOT NULL REFERENCES taxonomy_terms(id) ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS content_tags (
 content_id TEXT NOT NULL REFERENCES content(id) ON DELETE CASCADE,
 term_id TEXT NOT NULL REFERENCES taxonomy_terms(id) ON DELETE RESTRICT,
 PRIMARY KEY(content_id,term_id)
);
CREATE TRIGGER IF NOT EXISTS category_kind_insert BEFORE INSERT ON content_categories
WHEN (SELECT kind FROM taxonomy_terms WHERE id=NEW.term_id) IS NOT 'category'
BEGIN SELECT RAISE(ABORT,'Category required'); END;
CREATE TRIGGER IF NOT EXISTS tag_kind_insert BEFORE INSERT ON content_tags
WHEN (SELECT kind FROM taxonomy_terms WHERE id=NEW.term_id) IS NOT 'tag'
BEGIN SELECT RAISE(ABORT,'Tag required'); END;
PRAGMA user_version=2;
COMMIT;
