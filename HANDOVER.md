# Jael · Current delivery handover

Approved scope: local-first Jael desktop UI, a local-only persistence backend, and an unsigned Windows x64 installer pipeline. The supplied interactive UI is the visual foundation; the Blueprint route maps source registers to visible demo surfaces. Product publisher metadata is **Jael - Created by OTSI Ltd.** Keep the existing Tauri identifier for upgrade continuity and keep smoke-only profile writes isolated from normal launches.

## Current state

The React/Tauri workspace follows the supplied Jael UI reference and includes an eight-step first-run flow, home composer, collapsible navigation, keyboard-operable search, settings, and demo-only capability surfaces. The Blueprint UI maps 16 routes plus 318 canonical operations, 15 permission actions, 19 multimodal feature records, and 15 acceptance scenarios. The local backend now uses a typed `jaelPort` client and Tauri commands backed by SQLite at the Tauri app-local-data profile under `data-v1/jael.db`; it stores workspace settings, onboarding, projects, activity records, local drafts, and Knowledge placeholders. Seed projects and Knowledge placeholders remain explicitly marked Demo. Project create/list/open/rename/archive/restore are local record operations; opening a project does not create or execute files. Browser preview uses an explicitly labelled, session-only demo adapter and never falls back to demo success after a native backend error.

Frontend validation passes `npm run check`, all 12 UI tests, and `npm run build`; Biome still reports the existing CSS specificity warnings. This Linux sandbox has no Cargo/Rust toolchain (`rustc` is unavailable), so Rust formatting, clippy, Rust tests, and Windows packaging remain unverified here. The configured Windows workflow runs those checks on the pushed code branch; review it before integrating. The workflow runs Rust checks, two real WebView smoke launches, NSIS packaging with the WebView2 offline installer, and retains an unsigned `.exe` plus `.zip`. Clean-machine offline install, upgrade, repair, uninstall, and reinstall remain unverified. No organization-validated signing certificate was provided; SmartScreen may report an unknown publisher.

## Build ledger · newest first

- S0.5 | Brand tokens and spelling. Edition 01 alone governs product appearance. Only Space Grotesk and JetBrains Mono are supported. Preserve display mode, density, motion and workspace state. [40cc1da](https://github.com/ckgefane-blip/jael-ai/actions/runs/51081186972) passed Windows checks, two launches and NSIS packaging.
- S0.4 · [ef4078c](https://github.com/ckgefane-blip/jael-ai/actions/runs/51072613302) · Passed frontend checks, Rust tests, two real WebView launches and unsigned NSIS packaging. Jael identity only. Preserve IPC, profile, app ID, command names and engineering scope. Verify the new branch before integration.
- S0.3 · [9508a7f](https://github.com/ckgefane-blip/jael-ai/actions/runs/51018698187) · Passed Windows proof including packaging.
- S0.2 · [6cc91ec](https://github.com/ckgefane-blip/jael-ai/actions/runs/51018560166) · Failed and superseded. Added LF checkout rules, config and typed envelopes. Review caught a stale success return before validation.
- S0.1 · [1fe5fb8](https://github.com/ckgefane-blip/jael-ai/actions/runs/51018170756) · Failed Windows Biome checkout formatting. Remaining steps skipped.

## Local backend boundary · current scope

Implemented now: `workspace_get_snapshot`, `projects_list`, `settings_save`, `onboarding_complete`, `projects_create`, `projects_open`, `projects_rename`, `projects_set_archived`, `drafts_save`, and `activities_record`. `activities_control` accepts stop/retry requests but returns `NOT_AVAILABLE_YET`; there is no worker or task runtime to control. Persisted records use the existing success/error Envelope with UUIDv7 request IDs and UTC timestamps. User data is retained in the app-local profile; no automatic purge or remote copy is performed.

Reserved for a later AI/backend phase: model discovery/loading/inference; provider credential setup/connectors and remote inference; agent/tool execution, queues, background tasks, and real stop/retry; research/web search; multimodal generation/transcription; code generation/build execution; Knowledge file selection beyond the UI picker, parsing, indexing, search, provenance/version history, import and export; context transfer/handoffs; account identity, telemetry, notifications, and project synchronization. These screens remain sample/demo or explicitly unavailable; they do not claim a real result. The existing `diagnostics.checked` proof event is metadata-only and remains separate from the local activity records.

## Remaining release gates

Run the Windows workflow and inspect both retained artifacts. On a clean Windows 11 x64 standard-user profile with networking disabled, verify the offline WebView2 setup, first install, launch/relaunch, upgrade, repair, uninstall with data preservation, and reinstall. Record these as unverified until there is Windows-runner or VM evidence. Public release also requires trusted OTSI Ltd. Authenticode signing with an RFC 3161 timestamp; do not use a self-signed certificate as a substitute.

Update this handover after each Windows build or lifecycle result with the workflow reference, test counts, artifact or failure, outstanding risks, and next owner. Keep historical build-ledger entries; documentation-only changes do not require another Windows package.
