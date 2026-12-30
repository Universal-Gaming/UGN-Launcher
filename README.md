# UGN Studios ? UGN Rust Launcher website

The static player website at <https://launcher.universalgaming.us/> has no build
step. Its distribution repository is `Universal-Gaming/UGN-Launcher`.

- `/` introduces the Minecraft: Java Edition launcher and shows genuine images.
- `/downloads/` separates Windows, Android and Linux availability and file details.
- `/help/` provides first-run guidance and searchable answers.
- `/licenses/` preserves complete UGN terms, upstream attribution, applicable
  software licenses and exact corresponding-source links.

`assets/site.css` and `assets/site.js` provide the shared presentation and
keyboard-accessible navigation, platform tabs, real-image viewer, help search and
clipboard controls. There is no simulated account, download progress or gameplay.
Earlier island/cinematic files remain in repository history and are not referenced
or loaded by these pages. No video or audio is part of the new player flow.

## What is actually available

UGN reports Minecraft API allowlist approval on December 30, 2026. This report
supersedes the earlier pending-review wording; it does not establish a successful
fresh account, resource-installation or gameplay test. The latest December 30 diagnostic completed Microsoft device authorization and
token exchange, Xbox Live and XSTS, then both Minecraft login endpoints returned
HTTP 403 with the allowlisted `InvalidAppRegistration` error. Entitlement/profile
requests were not made. Mojang?s December 30 email confirms batch approval but
does not name a client ID. Application-specific approval/activation remains
unresolved; neither the email nor the test establishes a verified game session.

The published **Android Preview 6** is an interface-testing build, not an accepted
gameplay release. Its exact 324,530,888-byte APK has SHA-256
`d2c184678fa0bc25034d2773e45eb48ac969c0e9f427882eb55478288f30dbc0`.
App source `189d346c07cf6c81f95ffbaf208489f169e004e2` and native source
`5dad6a20020405eb5f55852751ce54717560983c` are distinct; matching source,
checksums and build/UI reports are linked from the licensing inventory. All nine
public prerelease assets were downloaded and matched their reviewed bytes before
the original download was enabled.

That exact signed APK installed, opened, loaded its native library, rotated and
resumed in a fresh Android API 36 x86_64 emulator with 16 KiB pages. It still
requires a privately prepared resource ZIP from a PC. Automatic mobile resource
setup is not included. Import, owning-account sign-in, gameplay, physical ARM64
devices and older Android releases remain unverified. API 26 is declared, not a
tested-device result. Preserve these limits until an independently verified new
APK is actually published.

New Windows packages are in validation; Linux has no verified public build.
Neither platform has a fabricated, disabled or placeholder download button.
The existing **historical UGN Worlds Preview 4** Windows installer is isolated in
the archive. Its version, filename, 329,130,266-byte size, SHA-256, source and
release URLs remain exact. `downloads/windows.json` is unchanged; experimental
availability does not change the accepted-release feed or its acceptance gates.

## Identity, evidence and retained owner work

The owner's emblem/social artwork remains unchanged. Real Windows Preview 5,
Android Preview 6 and historical Preview 1 PNGs remain byte-identical and clearly
dated/scoped. See [capture provenance](screenshots/README.md). They do not verify
newer binaries. Never relabel old images, fabricate application states or use a
decorative game as evidence.

The site's Bing ownership verification, canonical URLs, organization/site/page
structured metadata, social images and existing image sitemap entries are
preserved. Descriptions now describe the actual launcher instead of the island.
The sitemap adds the real downloads/help pages.

`analytics.js` is unchanged: optional Google Analytics loads only after consent,
the existing consent key/settings and privacy notice remain, and the public
visitor badge is separate. `assets/visitor-counter.js` contains the unchanged
owner counter body, including its existing service key, hostname rules and
timeout/failure behavior. CNAME, robots, update metadata and license text are not
changed by the redesign.

Customer pages keep source and upstream credits in the licensing destination.
This presentation does not remove LGPL-3.0-or-later, historical MIT, copyright,
corresponding-source or third-party-notice obligations. The full existing legal
sections and UGN-MDAL text are retained without reinterpretation.

## Maintenance and verification

Serve the directory locally with `python -m http.server 8080`. Review desktop and
narrow mobile layouts, keyboard navigation, platform deep links, image captions,
search, dialogs, copying and expanded file details. Check actual links and bytes
before any new package button is added. Preserve original screenshots and test
records; no website change counts as application or clean-device acceptance.

[VERIFICATION.md](VERIFICATION.md) retains earlier evidence and the current local
checks. Local browser work uses isolated profiles, blocks external requests and
audio/video, and never uses a person's account or normal browser session.
Publication and live deployed-byte verification are separate owner-controlled
steps. Repository edits alone do not publish a site or approve a release.
