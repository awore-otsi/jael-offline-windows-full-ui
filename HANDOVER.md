# Jael · Current delivery handover

Approved scope: local-first Jael desktop UI, no backend, and an unsigned Windows x64 installer pipeline. The supplied interactive UI is the visual foundation; the Blueprint route maps source registers to visible demo surfaces. Product publisher metadata is **Jael - Created by OTSI Ltd.** Keep the existing Tauri identifier for upgrade continuity and keep smoke-only profile writes isolated from normal launches.

## Current state

The React/Tauri workspace follows the supplied Jael UI reference and includes an eight-step first-run flow, home composer, collapsible navigation, keyboard-operable search, local appearance/settings sections, and demo-only workspace surfaces. The Blueprint UI maps 16 routes plus 318 canonical operations, 15 permission actions, 19 multimodal feature records, and 15 acceptance scenarios. The typed `jaelPort` routes local project, draft, activity, and unavailable-capability behavior without a backend. Model, provider, agent, research, media, export, and remote operations are not connected or executed. Onboarding choices and safe appearance preferences persist locally; demo records are session-only.

Local validation on this updated source passed `npm run check`, all 9 UI tests, and `npm run build`; Biome still reports CSS specificity warnings. This Linux sandbox has no Cargo/Rust toolchain, so Rust checks and Windows packaging were not run here. The updated workflow is configured to run Rust checks, two real WebView smoke launches, NSIS packaging with the WebView2 offline installer, and retain an unsigned `.exe` plus `.zip`. Clean-machine offline install, upgrade, repair, uninstall, and reinstall remain unverified. No organization-validated signing certificate was provided; SmartScreen may report an unknown publisher.

## Build ledger · newest first

- S0.5 | Brand tokens and spelling. Edition 01 alone governs product appearance. Only Space Grotesk and JetBrains Mono are supported. Preserve display mode, density, motion and workspace state. [40cc1da](https://github.com/ckgefane-blip/jael-ai/actions/runs/51081186972) passed Windows checks, two launches and NSIS packaging.
- S0.4 · [ef4078c](https://github.com/ckgefane-blip/jael-ai/actions/runs/51072613302) · Passed frontend checks, Rust tests, two real WebView launches and unsigned NSIS packaging. Jael identity only. Preserve IPC, profile, app ID, command names and engineering scope. Verify the new branch before integration.
- S0.3 · [9508a7f](https://github.com/ckgefane-blip/jael-ai/actions/runs/51018698187) · Passed Windows proof including packaging.
- S0.2 · [6cc91ec](https://github.com/ckgefane-blip/jael-ai/actions/runs/51018560166) · Failed and superseded. Added LF checkout rules, config and typed envelopes. Review caught a stale success return before validation.
- S0.1 · [1fe5fb8](https://github.com/ckgefane-blip/jael-ai/actions/runs/51018170756) · Failed Windows Biome checkout formatting. Remaining steps skipped.

## Remaining release gates

Run the Windows workflow and inspect both retained artifacts. On a clean Windows 11 x64 standard-user profile with networking disabled, verify the offline WebView2 setup, first install, launch/relaunch, upgrade, repair, uninstall with data preservation, and reinstall. Record these as unverified until there is Windows-runner or VM evidence. Public release also requires trusted OTSI Ltd. Authenticode signing with an RFC 3161 timestamp; do not use a self-signed certificate as a substitute.

Update this handover after each Windows build or lifecycle result with the workflow reference, test counts, artifact or failure, outstanding risks, and next owner. Keep historical build-ledger entries; documentation-only changes do not require another Windows package.
