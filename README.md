# UGN Rust Launcher website

The UGN Studios project site is a static page served from `index.html` at
<https://launcher.universalgaming.us/>. The website/distribution repository remains
`Universal-Gaming/UGN-Launcher`; current application source is
[Universal-Gaming/UGN-Rust-Launcher](https://github.com/Universal-Gaming/UGN-Rust-Launcher).
There is no build step.

## Current and historical releases

UGN Rust Launcher is an unpublished development candidate. Its public Microsoft
registration is configured and AppID Review was submitted, but submission is not
approval. Real Minecraft authorization, owning-account installation, native Play
and clean Windows acceptance remain unverified. Current product copy must not
reuse older gameplay or installer evidence as a new release pass.

The only installer offered by this page is explicitly **Historical UGN Worlds
Preview 4**, version `0.1.0-preview.4`. Keep its actual filename, size, SHA-256,
release and source links synchronized with the unchanged `downloads/windows.json`.
Do not rename that artifact or change its source revision to the new product.
Its earlier separate-launcher/setup flow is historical, not the new player workflow.

A new release needs the exact verified installer and portable files, matching
committed source, hashes, publisher configuration, owner enforcement and real
acceptance evidence. Upload and verify the exact release assets before adding
new download links or changing metadata. Never use placeholder files, hashes,
buttons, approval claims or incomplete/private-PC archives. This site change
alone does not publish an application or complete acceptance.

## Product boundaries

The new source keeps game-account controls, authorized resource preparation and
native Play in UGN. Public game access requires verified entitlement and matching
identity; optional UGN profile identity does not supply either. Account-free
local-preview/developer modes and fake sessions are refused by public builds.
Private nondefault harnesses are test tooling, rejected by public packaging and
excluded from authenticated acceptance. Recognized service outages may use only
the same account's matching private owner proof, never authorize new downloads.

The site contains no simulated current launcher UI, account status or installation
progress. The interactive voxel background is decorative. Server address copying
does not establish live server availability, protocol compatibility or a successful
new-client game session. Android has no verified APK.

## Images and attribution

The versioned `assets/ugn-rust-launcher-mark-v2.png` and
`assets/ugn-rust-launcher-social-v2.jpg` are the new original website emblem and
matching social card, generated for UGN Studios. The same mark is used for the
header, hero lockup, favicon, apple-touch icon and link preview. Earlier
`assets/ugn-rust-launcher-banner.svg` and `assets/ugn-rust-launcher-icon.png`
remain as historical source-matched artwork; this website presentation does not
claim that previously published or candidate application binaries use the new
mark.

Three unmodified December 29 UGN Rust Launcher Preview 5 candidate captures show
the installed launcher's welcome, signed-out Play and Accounts on the development
PC. Their source is `9068477bf97914a7820d14cab21d00f8d577c3e8`; the installer and
normal welcome/navigation checks do not establish owning-account setup/gameplay
or clean Windows acceptance. The application remains unpublished.

The two December 15 UGN Worlds Preview 1 images remain explicitly historical;
they are not Preview 4 or new-candidate evidence. See [capture provenance](screenshots/README.md)
for exact image and executable hashes. Add captures only after actual-binary QA,
visual privacy review and recording their provenance. Do not relabel old images
or add mockups.

Preserve Horizon authors' copyrights, LGPL-3.0-or-later, earlier MIT grants and
third-party notices with corresponding source and packages. Product branding
does not replace those license obligations or imply Mojang/Microsoft affiliation.

## Licensing & credits

[UGN Studios licensing and Horizon attribution](https://launcher.universalgaming.us/licenses/)
are published alongside the website. [UGN-MDAL 1.0](licenses/UGN-MDAL.txt) is
reproduced from the UGN Studios license file for designated UGN-owned website
branding, original artwork and documentation only, to the extent legally
protectable. It does not impose restrictions on LGPL, historical MIT, or other
third-party licensed code or assets. See [the matching application source](https://github.com/Universal-Gaming/UGN-Rust-Launcher) for its actual application licenses and notices.

## Verification and publication

Before publishing, review the actual desktop and narrow mobile page: no horizontal
overflow, readable branding/hash details, genuine images, working anchors/help and
server copying, correct current/historical status, and unchanged Preview 4 links
and metadata. Check browser console and failed requests. Use an isolated local
headless browser, not a person's existing browser profile.

For a later authorized local preview, serve this directory with
`python -m http.server 8080` and open `http://localhost:8080/`. Network/browser and
live deployment checks must be recorded when actually performed, separately from
static inspection. [VERIFICATION.md](VERIFICATION.md) preserves prior evidence
and distinguishes the unpublished branding draft. No website publication or new
release acceptance follows from editing these files.
