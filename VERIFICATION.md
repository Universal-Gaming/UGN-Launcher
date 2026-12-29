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


## UGN Rust Launcher branding draft - unpublished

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
