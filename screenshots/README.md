# Genuine application captures

These files are unchanged application-window/renderer captures, not interface
mockups. Current candidate and historical captures have separate scopes below.

## Historical UGN Worlds Preview 1

The December 15, 2026 captures show Preview 1 and are explicitly historical on
the site. They do not establish the behavior of Preview 4 or UGN Rust Launcher.

| File | Capture | SHA-256 |
| --- | --- | --- |
| `launcher-preview-1.png` | Native Windows launcher, 1196 × 768, account setup required | `1af7fef6d6f2ab96fca9b984120b35b70bc8905f8cc9b19423d4c575d0db81a9` |
| `client-preview-1.png` | Native client title, 1280 × 720 | `fc544b126a446f4f5080bd7eb21e137515faee218d40766151bfda93558f7308` |

The launcher capture corresponds to the `home-final.png` artifact in the
`launcher-20261215T101809Z` design check. The client capture corresponds to
`1280x720/home.png` in the `20261215T103008Z` design check. Source verification is
documented in the UGN-Worlds repository's `docs/ugn-preview-verification.md`.

Both images were visually inspected for private account identity, paths and
credentials before copying. No account is connected in the launcher image.
UGN Studios artwork retains its existing provenance and ownership; Horizon's
code and third-party components retain their original licenses and notices.

## UGN Rust Launcher Preview 5 candidate

These genuine December 29, 2026 images show the installed `0.1.0-preview.5`
candidate on the development Windows PC. The actual installer completed Install,
Done and Launch; the ordinary first-start welcome then completed Continue,
followed by Play and Accounts. No forced page or precompleted onboarding was used.
The application window was captured on a private desktop, without switching the
user's desktop. The images were reviewed for private paths, accounts and tokens;
no authentication was started.

| File | State and dimensions | SHA-256 |
| --- | --- | --- |
| `ugn-rust-launcher-preview-5-play.png` | Signed-out Play after Continue, 1196 x 768 | `e4015403dfae0b261083184fd922528357834538be09f0082ecec5a1e44da8e7` |
| `ugn-rust-launcher-preview-5-welcome.png` | Actual first-start appearance welcome before Continue, 1196 x 768 | `a0b7ecb4c3796ac971b33007e21cff3a8eee0d0de61d3adb24954fb269b5e54e` |
| `ugn-rust-launcher-preview-5-accounts.png` | Accounts before starting Microsoft sign-in, 1196 x 768 | `013496a5e1e27659e0dc1ed80499a81424c68c2496b1f89ea44eeb968722a71d` |

Source/build revision: `9068477bf97914a7820d14cab21d00f8d577c3e8`.
The candidate's rebuilt launcher SHA-256 is
`dfe748fbf4d052abe30b371b66f248af7841d78e52579a2d021df6d97d5aebcd`.
The private GUI report's installer SHA-256 matches that candidate's setup artifact.
All three PNGs are byte-for-byte copies of `installed-after-continue.png`,
`installed-first-welcome.png` and `installed-accounts.png` from the retained
`source/.local/release-audit/installer-qa/setup-gui-9068477bf9/` evidence.

This is development-host installer/startup/navigation evidence. It does not
establish clean Windows behavior, successful Microsoft/Minecraft authorization,
ownership, required-game-file installation or gameplay. AppID Review submission
is not approval; those acceptance checks remain unverified. The candidate is
unpublished and its metadata retains `publication_ready: false`. The site's
Preview 4 download record is unchanged.

The banner/icon are artwork rather than application captures. Retain the Preview 1
files and their historical labels. Future screenshots must record their date,
source/build and executable/image hashes, dimensions and actual tested state,
with a privacy review. Never relabel old images or use mock screens as evidence.
