# YO Island — 1.0 Alpha preview

Բացեք `index.html` (կամ առանձին YO-Island-Foundation-0.1.html ֆայլը) ժամանակակից դիտարկիչով։ Տեղական սերվերի համար՝ `python -m http.server 8000`, ապա բացեք `http://localhost:8000/`։ Cloudflare static assets-ի համար հրապարակեք այս պանակը։

Կառավարում՝ սլաքներ / WASD, Q/E կամ սահեցում՝ տեսախցիկի շրջում, քարտեզ՝ արագ տեղաշարժ։ CMS-ը տեղական ցուցադրական վահանակ է, ոչ պաշտպանված ադմինիստրացիա։ Կարգավորումները պահվում են localStorage-ում։

Գործում են՝ Canvas հեռանկարային տեսք, պարզ շինություններ, 12 թաղամասի քարտեզ, տեղաշարժ, փակման կարգավորումներ, մետրոյի/տրամվայի ժամանակային սիմուլյացիա, 6 հարկի 45 սրահի ցուցակ, 5 հարկանի վարչական կենտրոնի ցուցակ, երևանյան ժամ, եղանակի API փորձ, ձեռքով եղանակ, բանների ստեղծում և JSON արտահանում։ Լեզուների աջակցությունը մասնակի է։

Դեռ չկան՝ իրական WebGL ինտերիերներ, բազմաօգտատերային սերվեր, անվտանգ հաշիվներ և դերեր, լիարժեք երթևեկության մոդել, ավտոբուս/տաքսի/նավ, լիարժեք կայարաններ, իրական դրամապանակ, գործընկերային պորտալ, իրական տվյալների բազա և գործարքներ։ Եղանակի ցանցային հասանելիությունը կախված է դիտարկիչից։

© 2026 YO Island. Նախագծի հեղինակ՝ Արտակ Ալոյան։ Նախատեսվող իրավատեր՝ «Քո հնարավորությունները» երիտասարդական, տեղեկատվական հասարակական կազմակերպություն։

## Առանձին CMS
Բացեք `admin.html` նույն տեղական սերվերից։ Հասանելիություն, ժամային սահմանափակումներ, տրանսպորտի տևողություն, եղանակ, Beacon, բաններներ, շինություններ, ճանապարհներ և տեղական գրառումներ։ Մոդուլների մի մասը միայն գրառումների կառավարում է։ CMS-ը հանրային փորձնական էջ է՝ առանց սերվերային նույնականացման։

Cloudflare-ի համար ստեղծեք `dist` պանակ և պատճենեք այնտեղ index.html, admin.html, css, js, assets։ Ապա `npx wrangler deploy`։ Մի հրապարակեք որպես պաշտպանված արտադրական համակարգ։

## YO CMS — սերվերային ճարտարապետության նախագիծ (2.86)

2.86-ը նախագծման փուլ է, ոչ աշխատող սերվերային տարբերակ։ Գործող ինտերֆեյսը չի փոխվում։

- [Առաջարկվող ճարտարապետություն և փուլեր](docs/cms-architecture.md)
- [API-ի ու Blogger / WordPress ներմուծման պայմանագիր](docs/cms-api-import-contract.md)

Հոսթինգ, տվյալների բազա և նույնականացման մատակարար դեռ չեն ընտրվել կամ գործարկվել։

## YO CMS — Backend Foundation (2.87)

[Տեղական սերվերի փորձնական հիմք և գործարկման ուղեցույց](backend/README.md)։ Python + SQLite տեղական փորձարկում, առանց վճարովի հոսթինգի։ Գործող քաղաքի ինտերֆեյսը դեռ միացված չէ սերվերին։

## YO CMS — Data Repository (2.88)

[Տեղական և սերվերային տվյալների ընդհանուր շերտ](docs/cms-data-repository.md)։ Առանձին փորձարկում՝ առանց քաղաքի իրական տվյալների տեղափոխման կամ գործող խմբագրիչի փոփոխման։

## YO CMS — Connection Center (2.89)

[Կապի փորձնական էջ](cms-connection.html) և [գործարկման ուղեցույց](backend/README.md)։ Տեղական սերվերի հասանելիության և վարչական ընթերցման ստուգում՝ առանց քաղաքի տվյալների փոփոխման։

## YO CMS — Server Content Studio (2.90)

[Փորձնական խմբագրիչ](cms-connection.html)՝ սևագրեր, հրապարակում, արխիվացում և խմբագրական պատմություն ընտրված փորձնական պահոցում։ [Գործարկման ուղեցույց](backend/README.md)։ Գործող քաղաքի խմբագրիչները չեն փոխվել։

## YO CMS Core — 3.00 Alpha

The city menu and YO City OS link to cms-core.html, the unified entry point. Browser-local city data and the CMS sandbox remain separate. On the local Python backend the hub detects the health endpoint and links to the actual server CMS and public renderer. Online static previews cannot use the server-only features. To build static assets, run `node scripts/build-preview.mjs` (only approved HTML, CSS, JS and assets are copied into dist). Wrangler custom builds use this command; if Cloudflare Workers Builds uses dashboard-controlled settings, set its build command to `node scripts/build-preview.mjs` and keep the existing deploy command. The backend and database must not be included in static deployment. Live publishing is not verified by repository integration tests.

## YO CMS 3.01 Alpha — Local Taxonomy

The CMS Connection Center now supports the taxonomy editor in both Local and Server Mode. Local Mode can create and rename categories and tags, assign one category and up to 24 tags to a saved draft, and retain revision snapshots. Existing sandbox data is read compatibly; classification remains in the browser's isolated sandbox, not the city store or production server. Local Mode is not multi-user storage; simultaneous writes across tabs are not guaranteed safe. Advanced bulk label management, collections, pages and menu remain server-only in this milestone.

## YO Island 3.02 Alpha — Visitor/Admin separation and Local Label Manager

The visitor menu no longer contains links to YO City OS, CMS Core or World Studio. Administrators can bookmark `/cms-core.html` or open `/admin.html` directly. Admin pages are marked noindex; hiding navigation and noindex are not authentication. Static previews still serve those pages by direct URL, and all Local Mode data remains browser-local. Do not store sensitive data there or treat the preview as a secure admin portal. Production access control needs an authenticated hosted backend or a host-level access policy.

Local Mode now supports label statistics, previewed add/remove/replace for up to 50 selected drafts, and merging up to 500 references across statuses while retaining the source label. Changes require confirmation, update record versions and revision history, and are stored with a single sandbox write. Stale preview plans are rejected; simultaneous cross-tab writes are not guaranteed safe. Server Mode remains unchanged, and dynamic collections, pages and menus still require the local backend. The preview build rejects administrative links in the visitor HTML.

## YO CMS 3.04 Alpha — Local Smart Collections

The isolated browser sandbox now saves versioned smart collections and resolves their published records live using type, exact category, case-insensitive title/body search, and all/any tag rules. Admin preview is available even for disabled collections. No shared online publishing or city-store migration. Public visitor navigation remains separate. The 3.03 hosted admin access gate is maintained in a separate PR pending account configuration.

## YO CMS 3.05 Alpha — Local Dynamic Pages

Local Mode supports versioned dynamic pages with title, introduction, enabled flag, and up to 12 unique ordered collection references. Preview uses one browser sandbox snapshot, excludes disabled collections and unpublished records, and shows up to ten items per section. Existing records and city storage are not migrated. The local pages are not shared online, and public city navigation stays separate. Hosted admin access is still pending Cloudflare account configuration in PR 60.

## YO CMS 3.06 Alpha — Local Dynamic Menu

Local Mode supports the same versioned menu editor as Server Mode: up to 12 groups and 50 page references, ordered groups/items, custom item titles, visibility and confirmed saving. The visitor projection excludes hidden groups, hidden items, disabled pages and empty groups; default titles follow current page names. Data remains in the isolated browser sandbox, not the real public city menu. No authentication or shared online publication is introduced; hosted Admin Access remains a separate configuration-dependent PR.

## YO CMS 3.07 Alpha — Local Public Renderer

Open the visitor preview from the CMS Core or Connection Center (`cms-local-preview.html`). It renders the saved local menu, enabled pages/collections and published records only, with read-only links and pagination. It uses the current browser/origin sandbox, updates on cross-tab storage changes, and does not share publications online. No administrative navigation is included. This is a rendering boundary, not authentication: localStorage is accessible to the browser owner. Existing city data and the hosted Admin Access PR are unchanged.

## YO CMS 3.08 Alpha — Local Backup & Restore

The administrative workspace links to `cms-backup.html`. Export a versioned JSON backup containing local records (including drafts), revisions, categories/tags, collections, pages and menu. Restore validates schema, types, references and file size (5 MiB), previews counts, requires export of current data plus explicit confirmation, checks the original storage value, and replaces only the CMS sandbox key. Close other CMS editing tabs before restoring; concurrent tabs are not transactional. Backups are not encrypted. No city, Blogger, server SQLite, credentials, or shared online data are included. Server backup and hosted access protection remain separate. Keep backups securely outside the browser.

## YO CMS 3.09 Alpha — Local Import Center

The CMS workspace links to `cms-import.html`. Import a CSV with title,bodyText and optional type,locale columns, a JSON array of those records, Blogger Atom post entries, or WordPress WXR post items. Limits: 5 MiB, 500 items, title 120 characters and body 4,000 characters. XML content is converted to plain text; formatting, link targets, attachments, labels, source IDs and dates are not migrated in this first milestone. Invalid and exact duplicate records (type, locale, title, body) are skipped; preview and explicit confirmation precede a single local sandbox write creating drafts with revision history. No live source requests, server import, city-store import, or automatic publication. Back up first and review imported drafts manually. Hosted access configuration remains separate.
