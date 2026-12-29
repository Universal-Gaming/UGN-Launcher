# UGN-Launcher

Official UGN Worlds launcher website. The static site is served from `index.html`
at <https://launcher.universalgaming.us/>. No build step is required.

The Windows download points to a versioned installer attached to a release in
this repository. `downloads/windows.json` records the actual installer filename,
URL, version, byte count, SHA-256 and corresponding source revision. The download
card shows the same artifact details and links to this metadata.

The release also includes the corresponding source archive and a link to the
exact UGN-Worlds source commit. Preserve those links and upstream license notices
with each versioned installer.

Before publishing a new installer, verify its build, a clean installation, normal
first-run setup and gameplay. Compute the final installer's SHA-256 and byte count;
update the release metadata and download card from those observed values. Upload
that exact file to the matching GitHub release before publishing the website link.
Never publish placeholder hashes, incomplete releases or private complete-PC ZIPs.

Public installers contain UGN program files, runtime support, required notices
and the unchanged compatibility provider. Licensed game resources are prepared
privately for each user during setup. Do not commit or upload private resources,
account stores, authentication tokens, credentials or personal worlds.

UGN Microsoft profile identity is separate from the compatibility provider's
normal game ownership and multiplayer checks. Keep this distinction clear in
the download instructions; local preview sessions remain single-player only.

Preview 3 adds automatic detection of compatible UGN resources and pinned
Minecraft: Java Edition 26.3 files, with Detect game files and Browse game folder
controls for rescanning or selecting a custom location. Setup reuses compatible
files and obtains missing or damaged files through the normal account flow.
Detection and reuse do not move or overwrite the source installation, worlds or
account stores, and do not replace sign-in or ownership checks.

Preview 4 adds a startup check of this repository's public Windows release
metadata. It displays **Up to date** or asks the player to update. The player can
defer the offer, review it later, or check manually. Updating opens the exact
versioned Windows installer in the default browser; players save their game and
close the launcher before running it. Existing Preview 3 and earlier users must
install Preview 4 once to receive these notices. Network errors do not block play.
Keep metadata and the installer card synchronized with each verified release.

The Android port is in progress. No tested APK or matching Android release is
available. Keep its card clear about that status and link the exact source
revision's port report. Publish an Android download only after its native build,
account flow, private resource preparation, controls and gameplay are tested.

The Screenshots section contains unmodified, visually reviewed Windows captures
from the December 15 Preview 1 checks. Their historical version and signed-out
account state are labeled; they must not be presented as Preview 4 captures.
See [capture provenance](screenshots/README.md). The browser feature guide is
illustrative and never reports a live installation or account state.

The Requirements and Installation help sections distinguish tested hardware
from unestablished minimum specifications. Keep the Horizon foundation and its
retained LGPL/MIT/third-party attribution visible when changing product copy.
New site content does not upgrade an existing preview's verification status.

For local review, serve this directory with `python -m http.server 8080`, then
open `http://localhost:8080/`. Check desktop and narrow mobile layouts, both
screenshots, section anchors, tab controls, server-address copying, all download
metadata and the absence of console errors. Do not update a download URL until
the exact matching release asset exists and its digest and size are verified.
