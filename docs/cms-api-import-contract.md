# YO CMS — API and migration contract (draft v1)

Design contract only; these endpoints do not yet exist. No provider credentials or external accounts are accessed by this milestone.

## API boundary

All endpoints are versioned under /api/v1. The server validates data, authorization and workspace membership; browser code is never authoritative. Public responses include only deliberately selected fields. Administrative responses use no-store caching.

| Method / route | Purpose |
|---|---|
| GET /public/content | Published list; type, taxonomy, district, locale, keyword, cursor and limit |
| GET /public/content/:id | Published projection or 404 |
| GET /public/collections/:id | Enabled collection results over published content |
| GET /public/pages/:id | Enabled page, enabled sections and public content |
| GET /public/menu | Enabled navigation and allowed links |
| GET /public/city | Public city configuration, availability and data version |
| GET /admin/content | Authorized list including drafts and archives |
| POST /admin/content | Create draft |
| PATCH /admin/content/:id | Update with expected version |
| POST /admin/content/:id/publish | Authorized publication transaction |
| POST /admin/content/:id/archive | Authorized archive transaction |
| GET /admin/content/:id/revisions | Private version history |
| POST /admin/content/:id/restore | Validate and restore a revision as a new version |
| POST /admin/content/batch | Dry-run or commit status/tag changes atomically |
| GET/POST/PATCH /admin/taxonomy, /admin/collections, /admin/pages, /admin/menu | Separate resource routes with validation and dependency checks |
| GET/PATCH /admin/translations | Source-version-aware translations |
| POST /admin/imports | Create staged import from validated upload |
| GET /admin/imports/:id | Counts, warnings, proposed mapping |
| POST /admin/imports/:id/commit | Apply reviewed import, with expected plan version |
| GET /admin/export | Authorized structured export; excludes secrets |

Pagination uses a stable cursor and bounded page size (proposed default 25, max 100). A public search request never falls back to an admin endpoint. All mutations return new version and request ID. Expected error classes: 400 invalid request, 401 unauthenticated, 403 forbidden, 404 missing or not publicly visible, 409 stale version / dependency conflict, 422 invalid fields, 429 rate limit. Return safe field errors, not stack traces. Idempotency keys on creation and commit are scoped to workspace and operation; retries return prior result for identical payloads, conflicts for changed payloads.

Example normalized opportunity (illustrative, not a real open program):
```json
{
  "type": "opportunity",
  "locale": "hy",
  "title": "Օրինակ կրթաթոշակ",
  "bodyText": "Փորձնական գրառում",
  "status": "draft",
  "district": "center",
  "deadline": { "kind": "date", "date": "2027-01-15", "instant": null, "originalText": "2027-01-15" },
  "funding": "unknown",
  "source": { "provider": "blogger", "site": "example.blogspot.com", "externalId": "example-id" },
  "detailsUrl": "https://example.com/program",
  "applicationUrl": null,
  "originalLabels": ["ուսանողական", "ամբողջական փոխհատուցմամբ"],
  "taxonomyIds": [],
  "expectedVersion": null
}
```

Deadline kind: date, instant, rolling, unspecified, none, unparsed. Preserve original wording for manual review. Never manufacture end-of-month or end-of-year dates for missing deadlines. Funding classification is unknown until confirmed, not inferred solely from keywords. External URL fields accept validated HTTP(S) only; sanitize all imported text/markup before publication. Source site identity is configured by the administrator, not arbitrary fetch URLs.

## Source adapters

| Source | Proposed input | Preserve | Review |
|---|---|---|---|
| YO local | versioned city backup and three separate language exports | stable original IDs, taxonomy, relationships, source status, original translations/revisions | missing IDs, ambiguous translation keys, invalid dependencies |
| Blogger | official export or authorized read-only API | blog ID, post ID, permalink, full original title/body, original publication/update timestamps, labels | Armenian deadline text, label mappings, duplicates, incomplete records, links |
| WordPress | WXR export or authorized read-only API | site identity, post ID, slug, content, categories/tags, dates, status, safe media references | custom post types, custom fields, shortcodes, external media, hierarchical categories |

The current Blogger feed in js/feed.js is a limited read-only display feed with shortened descriptions. It is not an authoritative full backup or a migration source. Import adapters must be tested against actual exported samples and current official provider formats before implementation. No scraping of private content and no automatic writeback to the original sites.

## Migration workflow

1. Export original source and retain it unchanged. Work on a separate staged copy. Choose only content required for the target CMS.
2. Parse with strict size limits and safe parsers. Disable XML external entities and remote resource loading for WXR/Atom. Strip scripts, event handlers and unsafe markup; do not fetch arbitrary embedded URLs.
3. Normalize fields and preserve original source metadata. Assign new stable IDs, map type and taxonomy, resolve links and translations.
4. Build dry-run report: total read, valid, skipped, duplicates, conflicts, missing fields, unparsed deadlines, unmapped labels, unresolved references. Show proposed changes and sample content.
5. Approve explicit mappings and import as drafts. Use source identity (workspace/provider/site/externalId) plus content fingerprint for repeat imports; do not use title alone. If the same source changed after a local edit, stage a conflict rather than overwrite.
6. Commit reviewed batch in one transaction, or use a clearly bounded transaction per chunk with per-chunk results. Write revisions and audit events. Reruns must not create duplicates.
7. Compare record counts and sample data, then manually publish selected drafts. Keep source sites unchanged. Test restoration before any real cutover.

## YO taxonomy mapping

Distinguish content type from thematic categories and labels. Keep original labels, including exact Armenian spelling, in source metadata. An explicit mapping table links source labels to stable internal taxonomy IDs. Country labels and audience labels remain distinct concepts. For example, preserve lowercase audience labels (երիտասարդական, պատանեկան, ուսանողական), funding label (ամբողջական փոխհատուցմամբ), and annual label (ամենամյա). Keep country label casing from source. Unknown labels are flagged, not silently discarded. Deduplication/normalization must not merge semantically different labels automatically.

## Local acceptance fixtures

Use fictional records for unit/integration tests: same external ID twice; changed source with local edits; missing deadline; Armenian text with Unicode; two labels mapped to one reviewed term; invalid URL; draft and archived records; missing taxonomy references; conflicting expected versions; failed batch transaction. Test a complete restore of a staged dataset. These are design requirements, not evidence of a running backend.
