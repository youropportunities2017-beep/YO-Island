# YO CMS 2.88 Alpha — Data Repository

This is an isolated development adapter, not a live switch in the YO City OS administration screen. Existing city data, localStorage settings and Blogger content remain untouched. No automatic synchronization or migration occurs.

## Shared asynchronous contract

`js/cms-repository.mjs` exports `localRepository(storage)` and `serverRepository({origin,token})`. Both expose:

- list(options), get(id): administrative content
- publicList(options), publicGet(id): published projections without revision or admin metadata
- create(fields), edit(id, fields, expectedVersion)
- publish(id, expectedVersion), archive(id, expectedVersion)
- revisions(id)

Common fields: type, title, bodyText, locale. All new items are drafts. The normalized response uses camelCase, stable IDs, versions and timestamps. List cursors are ordered by ID. Errors expose status codes, including 404 for unavailable public records and 409 for stale versions. No fallback from server errors to the local repository, because it would conceal failed writes.

Local mode uses a separate sandbox storage key (yo-cms-repository-sandbox-v1), not the existing city state. It is not protected from other scripts or device users. Local writes are synchronous within the calling tab; simultaneous writes from several tabs are not transactional. Server mode is a loopback development client tested from Node.js. Tokens are passed only in memory and only on administrator requests. Redirects and non-loopback origins are rejected. The Python backend does not serve the city frontend or enable cross-origin browser access; a same-origin integration must be designed before using this adapter in a browser.

## Run tests

From repository root with Python 3.10+ and Node.js 22:

```sh
node --test tests/cms-repository.test.mjs
```

The test starts a temporary local Python server and database, exercises the same lifecycle contract in both modes and deletes the temporary database. It never imports live records.

## Deliberately deferred

Existing Studio/Library integration, real account authentication and roles, PostgreSQL, type-specific fields, taxonomy, translation and migration adapters. Keep the 2.85 city preview unchanged until the staging integration is implemented and reviewed. The repository alone is not a production CMS.
