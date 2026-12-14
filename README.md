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

## YO Island 3.03 Alpha — Admin Access

The hosted Worker bundles the four administration HTML pages separately from public static assets. `/admin.html`, `/cms-core.html`, `/cms-connection.html`, and `/world-studio.html` (including canonical aliases) require a verified Cloudflare Access JWT and an email on the explicit administrator allowlist. With missing configuration the Worker returns 503 for those pages, and unauthenticated or unauthorized requests are denied. Public city and Blogger feed remain public. Local Python development is unchanged and must stay loopback-only. This is an entry gate, not multi-user database authorization; local browser data remains local.

Before deploying 3.03, configure Cloudflare Zero Trust > Access > Applications with a self-hosted application covering the four exact admin HTML paths on your Worker hostname (and aliases if used). Set an Allow policy limited to the intended administrator email addresses; do not use Bypass or Everyone. In Workers & Pages > selected Worker > Settings > Variables and Secrets, configure `YO_ACCESS_TEAM_DOMAIN` (full https://TEAM.cloudflareaccess.com URL), `YO_ACCESS_AUD` (the application audience tag), and `YO_ADMIN_EMAILS` (comma-separated approved email addresses). Do not commit account details or tokens to GitHub. Use the canonical HTML URLs for sign-in. Install dependencies with `npm install` and deploy via the existing Wrangler workflow. Check that public navigation works, a private browser without sign-in cannot load admin HTML, and an authorized administrator can load all four pages. Cloudflare configuration and live sign-in must be verified by the account owner; no deployment is performed by repository tests.

Official documentation: https://developers.cloudflare.com/workers/configuration/cloudflare-access/ and https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/.
