# YO Center CMS server preview (2.34 Alpha)

This is an opt-in preview, not a deployed production CMS. The existing public Worker keeps working without the database binding. Use a separate preview Worker and a fresh D1 database before enabling publication.

## Setup
1. Create a dedicated D1 database in Cloudflare. Apply migrations/center-cms/0001_init.sql using the D1 console or Wrangler.
2. Bind that database to the preview Worker using the binding name YO_CMS_DB. Use the real database ID in the preview configuration; do not replace the public Worker name or bind an unrelated booking database.
3. Add a randomly generated secret of at least 32 characters as a Worker secret named YO_CMS_ADMIN_TOKEN. Never commit or share its value. Only use the editor over HTTPS and rotate the secret if exposed.
4. Build the static assets including center-cms.html, world-studio.html, admin.html, index.html, css, js and assets. Keep Worker source and migrations in the repository, not in dist.
5. Open center-cms.html, check the public revision, optionally load the public content, save a local draft, then explicitly publish. Publishing replaces the complete public catalog, so export a backup first. An outdated revision returns HTTP 409 instead of overwriting newer content.
6. Verify publication in a separate browser session. The public GET contains published content only; do not put private records in it.

## Limits
The shared secret protects the write API, not the editor page itself. There is no user account, role system, audit history, or rate limiting yet. A real preview D1 integration test and operational security review are required before production use. The browser retains local drafts; after successful server retrieval visitors see published content rather than those drafts. Without a configured server the local-only preview remains available.

## Prepared preview configuration

Use the dedicated Worker name `yo-island-cms-preview` and a new D1 database with the same name. The repository includes `wrangler.cms-preview.example.jsonc`. Copy it to a local `wrangler.cms-preview.jsonc`, replace the database ID placeholder, and configure the secret in the Cloudflare dashboard (not in source code).

The isolated asset build is `node scripts/build-cms-preview.mjs`. It writes to `dist-cms` and does not deploy anything. For a Git-integrated preview Worker, select the branch `feature/center-cms-server`, the dedicated configuration, and the isolated build directory. Do not change the public Worker's configuration.

The public GET endpoint must return a valid revision and empty catalog after migration, before any publication. Verify protected writes and separate-browser readback only on the preview Worker.
