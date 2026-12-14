# YO Event & Venue Manager 1.0 — preview

This branch is NOT a production deployment. The existing main branch and live Worker are unchanged.

## Cloudflare setup (preview environment first)

1. Create a D1 database for the booking preview. In the Worker configuration bind it as `BOOKINGS_DB` using its actual database ID. Do not use a production database for initial tests.
2. Apply `migrations/0001_venues.sql` to that database (for example, use Wrangler D1 migrations after adding the D1 binding). All four rooms are disabled by default, because the center's fourth floor is not yet open.
3. Set Worker secrets `BOOKING_ADMIN_TOKEN` (a long randomly generated unique value) and `BOOKING_TURNSTILE_SECRET`. Set public variable `BOOKING_TURNSTILE_SITEKEY` for a Turnstile widget restricted to the preview hostname. Never commit secrets.
4. Include `booking.html` in the existing dist asset packaging. The Worker imports `booking-api.js`; retain the existing Blogger feed and other asset routing. Verify deployment target and preview hostname before deploying.
5. Open booking.html#admin and authenticate with the preview token; enable a test room only after ensuring it is accessible in the center. Open booking.html as a visitor. Test submit, status lookup, approval, rejection, cancellation, simultaneous conflicting approvals, disabled rooms, missing secrets, invalid data, and denied admin calls.
6. Before launch, replace the preview shared-token admin access with proper individual authenticated roles (e.g. Cloudflare Access plus validated identity), implement rate limits, moderation and retention policy, audit log, accessibility and full localization; review security. Verify the room access state from the city CMS against the server state; those remain separate in this preview.

## Scope
- Public calendar for approved requests; pending titles are never listed publicly.
- Submission uses Turnstile; no contact details, names, ages, or personal profiles are requested. Titles are moderated before publication; do not put identifying details in titles.
- Anonymous secret ticket for status checks; only hash stored. No email or account recovery.
- D1 trigger prevents overlapping confirmed reservations. Pending requests can overlap within a limit; only one can be approved for a given room/time.
- Four candidate rooms on floor 4. Dates use Asia/Yerevan (UTC+4), durations 30 min–4 h, 90-day horizon, 15-minute slots.
- This is an Armenian-language preview, not a finished registration/attendance system. Live events, attendee registration, payments, accounts, full room integration and calendar grid are not implemented.
- A pending request is not an actual reservation. No deployment or runtime verification is implied by this code.

## Connected Workers Builds configuration

- Worker name: `yo-island-bookings-preview`
- Branch: `feature/venue-booking-v1`
- Root: repository root
- Build: `mkdir -p dist && cp -r index.html admin.html booking.html css js assets dist/`
- Deploy: `npx wrangler deploy --name yo-island-bookings-preview`
- D1 binding: `BOOKINGS_DB` (configured in wrangler.jsonc).
- Do not point this preview at the existing production Worker.
- Database creation and schema execution were reported by the operator; independently verify using the read-only venues and calendar endpoints after deployment.
- Before configuring secrets, public submissions must remain disabled. Never put admin tokens or Turnstile secrets into GitHub source or chat.

After the first build, inspect Cloudflare's deployment logs and test GET /api/booking/venues and GET /api/booking/calendar. A successful build alone does not verify database access.
