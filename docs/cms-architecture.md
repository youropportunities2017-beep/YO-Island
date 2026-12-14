# YO CMS — 2.86 Alpha: server architecture proposal

Status: design only. The running YO Island preview remains 2.85; no database, hosting, authentication, public write API or migration has been provisioned. Armenian is the default editorial language, with translations as separate fields. All decisions below are proposals to validate before implementation.

## 1. Goals and boundaries

One source of truth for YO Island and the future YO information website, with independent presentation clients. Keep the existing local demo available until a server-backed staging environment passes the acceptance tests. Do not replace the current live Blogger or WordPress site during initial migration. Start with the virtual youth center and reuse the content model later for the information platform.

## 2. Proposed architecture

```text
Visitor (city / information site / mobile web)
    -> HTTPS public read API -> published projection/cache
                                           |
Admin browser -> HTTPS admin API -> service layer -> PostgreSQL
                    |                 |                |
              authentication      validation        transactions
              permissions         revisions         taxonomy/records
                    |                 |
                audit log        import staging <--- Blogger / WordPress / local backup
                                     |
                              optional media storage
```

- Keep frontend HTML/CSS/JS and existing 3D engines independent from database access. Replace direct cityRead/citySave calls progressively behind a repository interface; never expose database credentials to browser.
- Initial backend: one small modular server application, REST JSON, same-origin deployment where practical. PostgreSQL is the proposed relational database because foreign keys, transactions and uniqueness constraints fit the content, taxonomy and revision relationships. Hosting and implementation framework are not selected. A local development environment is sufficient.
- Keep public reads and administrator writes separate. Public endpoints must derive a safe published projection on the server; never return all rows for client-side filtering.
- Store city access, map data, profiles, room/transport settings separately from CMS editorial content. Visitor preferences and private personal progress stay on-device until an explicit account/privacy design exists.
- Use a cache invalidation event or version number after a committed publication; no background worker is required for the first version. Never allow cached drafts.
- Store uploaded files outside executable directories with file size/type checks; defer remote media fetching until it is secured and required.

## 3. Logical data model

Stable UUID primary keys are generated once; source identities are separate. All server timestamps are UTC. Calendar dates (e.g. application deadline) are date-only with an explicit precision and optional timezone/instant; do not invent dates when unknown.

| Table | Purpose and relationships |
|---|---|
| workspaces | One initial YO workspace; ownership boundary for every business record |
| users / memberships | Auth provider subject and workspace role; no passwords in CMS records |
| content | UUID, workspace, type, source locale, title, body text, status, district, slug, version, created/updated/published timestamps; typed fields validated by type |
| opportunity_details | One-to-one content; funding, deadline kind/date/instant, country, application/details URLs, organizer; preserve original text |
| event_details | One-to-one; event kind, start/end date or instant, location |
| partner_details | One-to-one; booth, resources, links; unique published booth per workspace/city |
| taxonomy_terms | Stable ID, kind category/tag, name, normalized lookup key, optional parent; parent belongs to same workspace and must be a root category |
| content_terms | Many-to-many tag links and at most one thematic category per record; unique pairs, foreign keys |
| translations | Entity ID, locale, field, translated value, source version, review state; unique entity/locale/field |
| revisions | Content ID, immutable version, before/after snapshots, author, timestamp, operation; restore creates a new revision |
| collections / collection_terms | Saved validated filters, all/any mode, visibility, ordered term relationships |
| pages / page_collections | Page metadata and ordered collection references |
| menu_groups / menu_items | Ordered groups, links to allowed views or entity IDs, visibility; no arbitrary executable targets |
| city_configuration | Versioned non-editorial configuration, validated by domain modules |
| import_runs / import_items | Staging, warnings, original source IDs, content hashes, review decisions |
| source_records | Unique workspace/provider/source-site/external-ID mapping; original URL and last import fingerprint |
| audit_events | Actor, action, object, timestamp, outcome; private administrative records |

All associations enforce same-workspace references, including translations and taxonomy. Do not rely only on UI limits or on title similarity. Use an optimistic version check and a transaction for each mutation, including revision creation, taxonomy changes, and publication. Prevent removal of referenced terms/collections/pages; use archival where needed.

## 4. Authorization and publication

| Capability | Visitor | Editor | Publisher | Administrator |
|---|---|---|---|---|
| Read published data | yes | yes | yes | yes |
| Create/edit own workspace drafts | no | yes | yes | yes |
| Review and publish/archive | no | no | yes | yes |
| Manage taxonomy/pages/menus | no | no | yes | yes |
| Import/export administrative data | no | no | no | yes |
| Manage members and settings | no | no | no | yes |

Initial single admin can hold all administrative capabilities. Roles are server-enforced on every request, including object ownership. Use a managed or standards-based identity provider and secure HttpOnly/Secure/SameSite cookies, CSRF protection for state-changing requests, MFA for privileged roles where supported, rate limiting, and audit records. Never hard-code passwords or tokens in GitHub or static frontend. No production access until HTTPS, permission tests, recovery and secret storage are confirmed.

Workflow: draft -> published -> archived; a later editorial update can be saved as a separate draft revision while the last published snapshot remains public. In the initial MVP, editing published material requires publisher permission or a separate draft. Imports start as drafts, regardless of source status. Archive removes the public projection and invalidates the cache. Restore is validated against current references and permissions.

## 5. Migration from current local preview

- Read the versioned city backup (yo-city-backup v1), not arbitrary browser localStorage. Keep original backup unchanged. Separate interface dictionaries, language packs and content translation exports are explicitly separate inputs.
- Map the nine content arrays from content-studio.js: opportunities, events, notices, partners, programs, banners, staff, games, history. Map taxonomy IDs, revision snapshots, collections, pages and menus with a deterministic old-to-new ID map. The city configuration moves separately; do not silently treat it as public editorial content.
- Existing translation keys include source fields and may cease to match after editing. Resolve against exact source snapshots; map unique matches to UUID and mark unmatched/ambiguous translations for review. Do not drop them silently.
- Legacy rows without IDs get stable import mappings scoped to the original backup/import source. Duplicate identical rows are reported, not automatically conflated. Re-import of the same file must not create duplicates.
- Local status absent means legacy published in the demo; imported copies are still staged as drafts. Preserve original status/date metadata for review.
- No visitor IDs, preferences, private data or credentials are imported as editorial content.

## 6. Implementation milestones (proposed)

1. Local backend and database migrations; content/taxonomy repository, seed fictional test data, protected admin identity and test accounts.
2. Staging-only read/write API and revision transaction; permissions and conflict tests. Connect Content Studio/Library to repository while keeping demo mode.
3. Taxonomy, collections, pages, menu and translations; public API projection and cache tests.
4. Dry-run migration tooling for local backup, Blogger and WordPress. Test with redacted samples, compare counts and resolve duplicates.
5. Staging backup/restore drill, mobile end-to-end testing, review deployment costs and readiness. Only after approval publish real content; keep Blogger and WordPress unchanged until a separate cutover decision.

## 7. Acceptance criteria

- A visitor cannot read draft, archived or private admin data via any public endpoint, including direct ID, search, collections or menu routes.
- Unauthorized writes fail; an editor cannot publish; access across workspaces is denied.
- Concurrent edits use expected version and return conflict without losing the other change.
- A failed multi-record write/import leaves content, relationships and revisions unchanged.
- Repeat import is idempotent; unresolved source IDs, dates and labels are visible in a report.
- Export/restore reproduces records, references, translations and revisions; a real restore drill is required.
- On mobile, CMS works without horizontal page overflow; city renderer remains independent of admin authentication.
- No passwords, tokens or private visitor records appear in public responses, source repository or export files.

See [API and import contract](cms-api-import-contract.md) for endpoint and migration details.
