# UGN-Launcher

Official UGN Worlds launcher website. The static site is served from `index.html`
at <https://universal-gaming.github.io/UGN-Launcher/>. No build step is required.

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
