# YO CMS Backend — 2.87 Alpha

Local development foundation, **not production hosting or production authentication**. The current YO Island visitor and administration screens remain unchanged and still use localStorage. This prototype deliberately uses SQLite and Python's standard library so it can be tested without paid hosting or a separate database service. PostgreSQL remains the proposed production database; migration, full role-based access, taxonomy, translations, imports and frontend integration are future work.

## Local setup

From the repository root on a computer with Python 3.10 or later:

```sh
python -m unittest discover -s backend -p 'test_*.py' -v
```

For manual local testing, set a random development-only `YO_DEV_TOKEN` environment variable (at least 32 characters) and start:

```sh
python backend/server.py
```

The server binds only to 127.0.0.1:8766. It initializes a local SQLite database at backend/yo-local.sqlite3. The local health endpoint is /api/v1/health. All /api/v1/admin/content routes require the development Bearer token; public endpoints never return drafts or archives. Do not commit the token or database, expose this server through a tunnel or reverse proxy, or use real private records in testing. The HTTP server is strictly a development tool, not a hardened production server.

## Scope

- GET /api/v1/health
- GET /api/v1/public/content and /api/v1/public/content/:id
- GET/POST /api/v1/admin/content
- GET/PATCH /api/v1/admin/content/:id
- POST /api/v1/admin/content/:id/publish and /archive
- GET /api/v1/admin/content/:id/revisions

New items are drafts; draft edits and publication/archive operations require expectedVersion and update the record and revision within one database transaction. Published records cannot be directly edited in this prototype. Only the nine content types, title, plain body text, locale, status and version metadata are implemented. List ordering uses UUID cursors (not chronological sorting). No real user accounts or multi-workspace isolation are implemented. No Blogger or WordPress accounts are connected; no original content has been imported. The API response format is provisional, including snake_case database fields.

Next: repository adapter and authenticated staging workflow, with PostgreSQL migration and production security reviewed before any real deployment.

## Connection Center — 2.89 Alpha

After starting the local development server, open `http://127.0.0.1:8766/cms-connection.html` **on the same computer** (adjust port if configured). Select Server Mode and enter the development token already configured in the server environment. The browser verifies health and authorized content-list reads; the token is held only in memory and cleared on disconnection, mode change or page exit. The page displays up to 25 administrative and 25 published records separately. It is read-only. Local Mode reads the separate repository sandbox, not the city data. The main YO City OS links to this diagnostics page; its existing content editors still use localStorage. A public static-hosted copy cannot connect to a remote server or send the token there. No automatic fallback, data migration or real accounts. Do not expose this loopback server publicly.

CI includes a browser test using a temporary server and fictional records.

## Server Content Studio — 2.90 Alpha

The same connection page now includes a prototype editor in either connected mode. Create and edit drafts, publish and archive test records, and inspect up to 100 revision snapshots. The admin list currently displays the first 25 records, with an indication when more exist. Changes affect only the selected sandbox or loopback database, never existing YO City OS, Blogger or WordPress data. Publication means visibility in the development API, not publication to the real website. Published content is read-only; archive removes it from the public list. Version conflicts preserve the unsaved input and require reopening the current record; an uncertain network outcome requires checking the list before attempting another write. Credentials remain in memory. No production identity, taxonomy, advanced fields, translation or migration yet.

## Server Content Library — 2.91 Alpha

The connection workspace adds title/body keyword search, type/status/language filters, 10/25/50-row administrative pages and global status counts. Both adapters implement the same query contract. Cursor order is by ID, not date; page contents can change between requests. Selection is page-scoped and resets on refresh, navigation or changes. No bulk mutation is enabled yet. The public list remains a first-25 preview and excludes administrative totals, drafts and archives. This remains an isolated development environment, not the existing city CMS or the real information website.

## Server Bulk Content Manager — 2.92 Alpha

Select up to 50 records on the current administrative page. Preview publish (drafts only) or archive (published only), then confirm. POST /api/v1/admin/content/batch validates the full selection and expected versions on preview and again in one SQLite write transaction at commit; any conflict aborts the entire batch. Each changed record receives its own revision. Preview never writes. Changing selection or refreshing the library invalidates the preview. Local mode uses one sandbox storage write, not cross-tab transactional isolation. No bulk deletion, cross-page selection, real publication or existing city data migration. A failed network response may leave the commit outcome unknown; refresh before repeating. The development backend must not be publicly exposed.

## Server Taxonomy Foundation — 2.93 Alpha

SQLite schema v2 adds a relational taxonomy catalog with up to two category levels, one category and up to 24 tags per draft, unique names per kind/parent (Unicode lowercase), and foreign-key-protected links. A v1 database is upgraded without replacing content. Authorized GET/POST /api/v1/admin/taxonomy list/create terms; PATCH /api/v1/admin/taxonomy/:id renames with expectedVersion. PATCH /api/v1/admin/content/:id/taxonomy assigns categoryId and tagIds with expectedVersion in one transaction and records a revision; unchanged assignments do not create a revision. This milestone is server API only; browser manager, local adapter parity, taxonomy search, deletion/merge, published-content editing and imports are deferred. Public responses do not yet expose taxonomy. Existing city and website data remain untouched. Test databases only.

## Server Taxonomy Manager — 2.94 Alpha

The connection workspace now exposes the private server catalog, with name search, category/tag creation, two category levels, rename with version checks, and refresh. Save a draft first, then assign one category and up to 24 tags in the Studio classification panel. Assignment is a separate versioned write; unsaved text and assignment changes cannot overwrite each other. Publishing is blocked while classification is unsaved. Only Server Mode supports this manager; Local Mode and the existing city CMS remain unchanged. Deletion, merging, taxonomy filters, public taxonomy projection and imports are deferred. No live data has been imported.

## Server Label Manager — 2.95 Alpha

Server Mode provides per-tag usage counts (total, drafts, published, archived), refreshed on connection, after bulk label changes, or manually. Select up to 50 drafts in the current library page for add/remove/replace. Merge transfers all current assignments from one tag to another, including published and archived records, up to 500 records per operation; the unused source label remains in the catalog to preserve historical references. Both labels must exist and differ. Preview is read-only; its fingerprint binds the action, terms, record versions and exact before/after assignment sets. Commit recomputes and verifies the plan in one SQLite write transaction, updates changed records and records one revision per change. A stale plan or more than 24 labels aborts the entire batch. No deletion, cross-page selection, automatic merging of names, real website changes or production deployment. Statistics after individual classification changes can be refreshed manually. Local Mode has no server label manager. Test data only.

## Server Smart Collections — 2.96 Alpha

Schema v3 stores collection definitions and tag links. Server Mode can create/edit, enable/disable and preview saved collections. Type, exact category and case-insensitive title/body query are combined with AND; selected tags match all or any. Up to 24 tag conditions. Results are recalculated from published records on each request. Admin preview shows first 25 matches and total; the public endpoint GET /api/v1/public/collections/:id/results supports cursor pagination, returns only enabled collections and public record projections. Disabled collections return 404 publicly. Existing v1/v2 databases migrate without replacing content. No automatic merge of collection tag rules, public city integration, dynamic pages, deletion or real hosting. Test data only.

## Server Dynamic Pages — 2.97 Alpha

Schema v4 stores dynamic pages and up to 12 ordered, unique collection references per page. Server Mode supports creating/editing titles and plain-text introductions, adding/removing/reordering sections, enabling/disabling pages and previewing saved pages. Public GET /api/v1/public/pages lists enabled pages; GET /api/v1/public/pages/:id/results returns only enabled pages, enabled collections and published content, with 10 results and a count/cursor per section. Disabled pages return 404. All data is resolved live in a read transaction. Version checks protect edits. Existing v1–v3 content remains unchanged during migration. The preview is inside the administrative workspace; no public HTML route, menu integration, rich-text editor, deletion or live-site publication yet.

## Server Dynamic Menu — 2.98 Alpha

Schema v5 adds a versioned menu configuration with up to 12 ordered groups and 50 page links. Server Mode supports group/link creation, removal from the menu (not deletion of pages), reordering, custom labels and visibility. PATCH /api/v1/admin/menu validates existing page references, duplicate links within a group, field limits and expectedVersion in one transaction. GET /api/v1/public/menu resolves current page names when custom labels are empty; hidden groups, hidden links, disabled pages and empty groups are omitted. The saved public projection can be previewed in the admin workspace. Existing pages and content remain unchanged. The actual public city navigation and live hosting are not integrated; only a loopback development API is provided. Local Mode remains unchanged.

## Server Dynamic Menu — 2.98 Alpha

Schema v5 adds one versioned menu configuration. Server Mode supports up to 12 ordered groups and 50 page links total, custom link titles, group/link visibility, ordering, removing links, and a saved public preview. Public GET /api/v1/public/menu includes only visible groups and links to enabled pages; empty groups are omitted and page titles are resolved live unless overridden. Admin PATCH uses expectedVersion and validates referenced page IDs in one transaction. The same page may appear in different groups but cannot repeat within one group. Existing city menu, Blogger, and WordPress are untouched. No public HTML renderer, external links or hosted deployment in this milestone.

## Server Public Page Renderer — 2.99 Alpha

With the loopback development server running, open http://127.0.0.1:8766/cms-public on the same device. The server renders the saved public menu, enabled pages, enabled collections and published content as escaped HTML, without a development token. Collection pages support next-page cursor navigation; page sections show up to 10 previews. Disabled pages/collections and nonpublished records return 404. The public renderer is read-only, noindex, uses a restrictive CSP and does not load third-party assets. This does not deploy the website, change the existing city menu, or make the development server safe to expose publicly.
