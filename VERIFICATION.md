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
