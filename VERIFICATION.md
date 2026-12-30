# Website review — December 28, 2026

This update adds genuine, explicitly historical Preview 1 captures, Horizon
attribution, installation help, measured-platform boundaries and a release
changelog. Existing Preview 4 installer links and metadata are preserved.
No new application release or Android APK is advertised by this change.

Headless Chromium checked the locally served page at 1365 × 1000, 390 × 844
and 320 × 812. All three layouts passed: no horizontal overflow, both real
PNG captures decoded at their expected dimensions, all section anchors resolved,
all five feature-guide tabs switched correctly, and installation help expanded.
The clipboard action copied `play.universalgaming.us`. Installer/source links
and the displayed SHA-256 matched `downloads/windows.json`; Android offered no
APK link. No JavaScript exception, failed request or HTTP error was recorded.
Desktop and mobile captures were visually reviewed.

Read-only live HTTP checks before the update returned 200 for the homepage,
Windows metadata and existing Preview 4 installer. The installer response length
was 329,130,266 bytes, matching GitHub's asset metadata. The live metadata version,
SHA-256 and source revision matched that published prerelease. These response
checks do not establish a fresh installer download hash or installation result.

The previous website baseline was `dd4f29eebb56f94c229dc4ddca773e10699b2221`;
its [Pages deployment](https://github.com/Universal-Gaming/UGN-Launcher/actions/runs/51933802503)
completed successfully. This file records local review, not deployment of the
new content. Publishing and a subsequent live check remain separate steps.


## UGN Rust Launcher branding review - December 28, 2026

The earlier dated review above applies to its original UGN Worlds website
revision. It does not verify this changed page or the new application candidate.

This draft changes current product branding/status and links to UGN Rust Launcher,
removes the simulated launcher/account tour and normal provider/local-preview
directions, and keeps the genuine Preview 1 images and Preview 4 installer clearly
historical. The new banner/icon are exact reviewed source-asset copies. No new GUI
capture, application release, Android APK, approval or game acceptance is asserted.

Static checks passed for historical download metadata/links, local assets and
anchors, unchanged capture hashes, exact approved banner/icon bytes, structured
metadata, three inline JavaScript blocks and their DOM references. The Preview 4
metadata retains its original checkout bytes and has no Git diff. No new asset
or installer was substituted into it.

Local browser review passed on December 28, 2026 (07:15 UTC December 29), using
cached Chromium with a fresh temporary headless profile and a localhost-only
server. The browser denied external page requests; Google Fonts and the Three.js
decorative library were intentionally blocked. This checks the fallback layout,
not the network-loaded decorative scene, analytics, external destinations or live
deployment.

At 1280x900, 1440x1000, 375x812 and 390x844, checks passed for horizontal bounds,
visible navigation, all nine internal-anchor targets, local image decoding,
the nine described source destinations and ten FAQ/disclosure open/close actions.
The server-address button copied the expected address and clipboard readback
matched. The historical hash remained selectable and could be copied/read back;
the page does not claim a dedicated hash-copy button. Expanded disclosures also
stayed within the viewport. Historical download/source links and served metadata
matched the retained record. No script exception, console error or failed local
asset request was recorded. Sixteen real page captures were saved privately and
representative desktop/mobile captures were visually reviewed. The browser was
stopped, its temporary profile removed and the local server shut down.

Current final-binary screenshots and live deployment checks remain pending. No
new release, application acceptance or publication follows from this local site
review.

The current product copy was then simplified for players: pending access review,
an owning Java Edition account, first setup/Play and clean Windows package checks,
with planned automatic file/runtime setup. Internal authentication and private
test-harness details remain in the linked source documentation. At 07:18 UTC
December 29, the same four-viewport local browser suite passed again and saved
sixteen refreshed private captures. The mobile release card, desktop hero and
mobile help were visually reviewed. No functional or historical-metadata change
was made; the same external-resource and application-acceptance limits apply.

## Preview 5 candidate captures - unpublished gallery draft

The preceding branding revision was subsequently published as website commit
`36fd385bdd0f2724490798f2b8c4f4b5698fb85a`. Its [Pages deployment](https://github.com/Universal-Gaming/UGN-Launcher/actions/runs/52472006085)
succeeded and read-only HTTP checks matched its exact committed homepage,
banner/icon, historical PNGs and metadata. The live LF-byte metadata hash was
`e850786762024df67ab06c5a78faa10bf239194939d9c569a16af9fb745d9d3a`,
identical to the previous website commit's metadata; the retained Windows CRLF
checkout hash is `6b507927af5e63346e4321e202945f5ea8041dc9603f0445edb049ad1694fc87`.

This separate draft adds three unchanged genuine images from the installed
Preview 5 candidate built from `9068477bf97914a7820d14cab21d00f8d577c3e8`.
The source GUI report matches that candidate's installer hash. The actual
development-host wizard completed Install, Done and Launch; its unseeded welcome
completed Continue, then Play and Accounts opened. No device authentication was
started. All three captures were visually reviewed and copied without alteration.
Their states, dimensions, executable/image hashes and private evidence location
are recorded in [capture provenance](screenshots/README.md).

The new gallery does not establish owning-account sign-in, game-file installation,
gameplay or clean Windows acceptance. The application remains unpublished,
`publication_ready` is false and review submission is not approval. Historical
Preview 1 images and Preview 4 download metadata/links are retained. Navigation,
FAQs, CNAME, workflows and analytics are unchanged. This gallery has not been
published. Its local results follow.

Static checks passed for all local assets/anchors, unique IDs, exact image bytes
and retained historical hashes. The existing navigation, both FAQ sections,
download section and every script block match the preceding deployed page;
the Preview 4 metadata retains its exact Windows checkout bytes.

At 10:30 UTC December 29, cached isolated headless Chromium passed the local
suite at 1280x900, 1440x1000, 375x812 and 390x844. All three candidate images
decoded at 1196x768 and browser-fetched SHA-256 values matched their original
captures. Local images, ten internal targets, the nine source destinations,
ten FAQ/disclosure controls, clipboard/address and selected hash copying,
metadata and horizontal bounds including expanded disclosures passed. There
were no script exceptions, console errors or failed local assets. Twenty page
captures were saved privately; the new gallery was visually reviewed on desktop
and both mobile widths. The browser/profile/server were cleaned up.

Only localhost was allowed. External fonts and the decorative Three.js library
were intentionally blocked, preserving the same fallback-layout scope as earlier
checks. No external page, authentication, new application acceptance or live
deployment was tested for this gallery update.

## Experimental testing-download draft - unpublished

The candidate gallery revision above was published as website commit
`012c80c184846c908cbe737353bd0bf789884d12`; its [exact Pages run](https://github.com/Universal-Gaming/UGN-Launcher/actions/runs/52502284764)
completed successfully. Read-only live checks matched its homepage, all three
candidate PNGs and retained assets to committed bytes. Preview 4 metadata
remained the same exact Git/LF bytes and hash recorded above.

The current separate draft prepares experimental installation/interface testing
downloads as requested by the owner. The latest actual Minecraft sign-in check
ended with HTTP 403 before a verified owning profile; its specific cause was not
retained. Review submission is not approval. Game-file acquisition, gameplay and
clean-device acceptance remain unverified. This is not a fully accepted release.

The page now places that limitation before distinct Windows/Android testing
cards. Windows download publication is pending; Android has no verified APK.
Neither card invents a URL, hash or download button. Only the unchanged historical
Preview 4 artifact is currently linked. Genuine candidate/historical captures,
legal credits, all JavaScript, CNAME, workflows, analytics and accepted-release
metadata are preserved. Actual experimental asset links will be inserted only
after owner-supplied publication evidence.

Static checks passed for local assets/anchors and unique IDs; all script blocks,
legal credits, both genuine screenshot galleries, the historical installer card
and exact Preview 4 metadata bytes are unchanged. At 11:25 UTC December 29, the
cached isolated Chromium suite passed at 1280x900, 1440x1000, 375x812 and 390x844.
It verified that the HTTP 403/review warning precedes both platform cards, each
pending state is explicit, no new Windows/APK or disabled download link exists,
and all prior image/hash, navigation, disclosure, clipboard and expanded-width
checks still pass. There were no script exceptions, console errors or failed
local assets. Twenty private page captures were saved; desktop/mobile download
sections and the narrow hero were visually reviewed.

Only localhost was allowed; external fonts and decorative Three.js were blocked.
The browser/server were stopped and the temporary profile removed. These are
pending-card/fallback-layout results, not a new binary, Android, authentication,
download-link or deployment verification. No public files were published by this
review, and accepted-release metadata was not changed.

Before the owner's status-page publication, Android's private prepared-resource
ZIP import requirement was made explicit; Windows automatic setup language now
names Windows. The Preview 5 gallery is labeled earlier evidence and pins
`9068477bf97914a7820d14cab21d00f8d577c3e8` on its element, with unchanged PNGs.
Separate Windows/Android prerelease tag families are documented only as planning
patterns in the maintainer README, not as asset links.

At 12:10 UTC December 29, the same four-viewport localhost-only suite passed
again, including the Android manual-import/no-automatic-setup text, earlier
gallery/source pin and all existing image/hash, interaction and width checks.
Twenty refreshed private page captures were saved; the desktop download cards
and mobile earlier-gallery rendering were visually reviewed. No script/console
errors or failed local assets were found. The browser/server/profile were
cleaned up. This final draft still offers no new Windows/APK link and changes no
accepted-release metadata; binary/device/authentication acceptance is not
implied by publishing the status page.

Latest status correction before publication: the initial Preview 6 Windows GUI
test found an inventory failure with long installation paths. The installer is
being rebuilt from the corrected source; checks of that rebuilt package remain
pending. The Windows card no longer implies the current package has passed.
Android compilation is still in progress, with no final APK installation/device
test. The cards and maintainer README now state these limits. Earlier Preview 5
captures retain their separate, source-pinned scope. This is a copy correction,
not a new binary or runtime pass; relevant static checks were repeated.

## Android Preview 6 download and actual captures - local draft

The pending-status page above was subsequently merged with the owner's new
emblem, social artwork, SEO, visitor counter and scoped licensing, then published
as `29fe20d5b2034abd7240f1838e989bc7b8cf1b9e`. This separate update preserves
those changes and keeps the new Windows package pending rebuilt-package checks.

Android `ugn-worlds-android-preview-6-20261229` is now a published experimental
prerelease, separate from the historical accepted-release feed. Before linking
it, all nine public assets were downloaded again and matched the reviewed names,
sizes and SHA-256 values; its distribution tag resolved to `29fe20d`. Public
unauthenticated HTTPS checks returned 200 for the APK, matching source and checksum
file with their expected lengths. These are artifact-publication checks, not game
acceptance. The exact APK is 324,530,888 bytes, SHA-256
`d2c184678fa0bc25034d2773e45eb48ac969c0e9f427882eb55478288f30dbc0`.
Its app source is `189d346c07cf6c81f95ffbaf208489f169e004e2`; native build source
is separately `5dad6a20020405eb5f55852751ce54717560983c`.

The exact signed APK installed and opened in a fresh Android API 36 x86_64 emulator
with 16 KiB pages. Packaged native-library loading, ordinary launcher UI,
rotation, Home/resume and Back checks passed. Two unchanged, privacy-reviewed
portrait/landscape captures are added with their source/APK/image identities in
[capture provenance](screenshots/README.md). No account was authenticated,
resources imported or native game activity started. Physical ARM64 hardware,
older Android versions, resource import, owning-profile verification and gameplay
remain unverified. The page states the private prepared-resource ZIP requirement
and absence of automatic mobile game-file preparation before its download.

At 13:30 UTC December 29, cached isolated headless Chromium passed at 1280x900,
1440x1000, 375x812 and 390x844. The localhost-only suite checked the actual APK,
source and checksum hrefs; exact displayed APK hash; app/native gallery pins; both
new decoded image dimensions and fetched SHA-256 values; earlier image identities;
all section anchors; visible navigation bounds; eleven disclosure controls;
server-address and selected historical-hash clipboard readback; unchanged
Preview 4 metadata; and horizontal bounds with disclosures expanded. Thirty-two
private page captures were saved; desktop Android gallery and mobile download
layout were visually reviewed. No script exceptions, console errors or failed
local assets were recorded. The local server/browser/profile were cleaned up.

Static preservation checks passed: owner head/CSS, scripts and footer are
unchanged, as are emblem/social bytes, license files, sitemap, analytics, CNAME,
all earlier PNGs and the historical metadata. The retained metadata's checkout
CRLF SHA-256 remains `6b507927af5e63346e4321e202945f5ea8041dc9603f0445edb049ad1694fc87`;
its Git/LF SHA-256 remains `e850786762024df67ab06c5a78faa10bf239194939d9c569a16af9fb745d9d3a`.
External fonts, decorative Three.js and the canonical-host license-page icon
were intentionally denied by the local browser. This verifies fallback rendering,
not live external resources. Website publication/live checks for this draft are
separate. Minecraft sign-in last reached HTTP 403; review submission, UI testing
and an experimental download do not establish approval or full game acceptance.

The emulator label was corrected to Android **API 36**, rather than an Android
OS version. At 13:32 UTC December 29 the same four-viewport suite passed again,
with thirty-two refreshed private captures in a separate evidence directory.
The narrow download card was visually reviewed. All prior image/link/hash,
interaction and width checks still passed; no historical evidence was replaced.


## Professional Minecraft launcher website ? December 30, 2026

This separate local redesign starts from the owner's deployed website revision
`ab120dd8e788719adddefaabadc6f25b25691e65`. The earlier dated reports above retain
their original scopes. They do not verify the new layout or current application.

The player flow is now Home, Downloads and Help, with a separate Licensing page.
UGN Studios is the primary identity and real application captures are the visual
centerpiece. Customer pages have no source-repository promotion or upstream
product-name marketing. Existing legal terms and attribution remain intact in
Licensing, with an added exact-build corresponding-source inventory. Original
Windows Preview 5, Android Preview 6 and historical Preview 1 PNGs and labels are
preserved. No new application or gameplay screenshot was invented or relabeled.

The cinematic intro, island/house exploration, audio and decorative game are no
longer referenced by player pages. Their owner history is preserved. No MP3/MP4
was fetched, played or modified for this redesign. Windows and Linux show their
actual unpublished status. The existing signed Android APK remains explicitly
an interface preview requiring a privately prepared resource ZIP; it does not
perform automatic mobile resource setup. Its exact existing download, hash and
emulator-only results remain separate from current development and game acceptance.

The owner supplied a December 30 Mojang Enforcement batch-approval email; it
confirms batch approval without naming a client ID. The final narrow diagnostic
completed Microsoft device authorization/token exchange (HTTP 200), Xbox Live
(200) and XSTS (200). Minecraft launcher/login and authentication/login_with_xbox
both returned HTTP 403 with the allowlisted InvalidAppRegistration error and an
application-registration information link. No entitlement or profile request was
made. Application-specific approval/activation remains unresolved; these facts
do not establish a rejection or game ownership result. No user email, headers,
credentials or raw authentication responses are included. Authenticated resource
installation and gameplay remain unverified. No new application release,
update-feed promotion or manual-acceptance pass is asserted.

Offline preservation checks passed for the exact owner analytics.js bytes,
original visitor-counter function/service key/hostname rules, Bing ownership tag,
emblem/social artwork, complete original UGN/Horizon/full-license legal sections,
UGN-MDAL text, all PNGs, CNAME, robots and historical Windows metadata. Canonical,
organization/site/page structured metadata and social-image identity are retained;
descriptions now describe the launcher. Every existing image sitemap URL remains,
with actual Downloads/Help URLs added. Local asset and cross-page anchor checks,
unique IDs, JavaScript syntax and diff whitespace checks passed. Corresponding
source remains available for each actual offered package. No legal terms were
reinterpreted or changed.

Final browser run finished at 2026-12-30T21:43:30.066Z.

The final local suite passed at 1440x1000, 1280x900, 390x844 and 375x812. It checked
real-image hashes/decoding, viewport bounds, visible/mobile navigation, mouse and
keyboard platform/gallery tabs, URL-selected platforms, screenshot thumbnails,
modal arrows/Escape/focus restoration, mobile touch swiping, help matching and
no-result search, expanded file details, retained fragment redirects, actual
server-address and checksum clipboard readback, exact APK links/hash and unchanged
historical metadata. Forty-three fresh private captures were saved. Representative
home, gallery and Downloads layouts were visually reviewed on desktop and mobile.
No script exceptions, console errors, failed local assets or audio/video requests
were found. Browser, temporary profile and local server were cleaned up.

A separate stage in the same isolated browser fulfilled a synthetic canonical
HTTPS origin entirely from local files, with every outgoing service request
blocked. It verified no Google tag before consent, decline, settings reopen and
opt-in behavior, and the unchanged visitor-counter URL. The Google request created
after explicit test opt-in was blocked; no analytics event was sent to the service.
The actual consent implementation was not modified. This stage is a local behavior
check, not a live network or deployment result. The owner's live publication and
exact deployed-byte checks remain separate steps.
