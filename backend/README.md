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
