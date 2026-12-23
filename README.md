# Jael

Jael is a local-first Windows desktop workspace for research, design, application planning, and software engineering. This source builds the requested UI foundation and an unsigned Windows x64 NSIS installer pipeline. It does not include a backend, model runtime, provider connection, account system, remote storage, or executable agent.

The first-run flow and workspace shell follow the supplied interactive Jael UI reference. The Blueprint UI maps the supplied operation, permission, multimodal, and acceptance registers to visible demo surfaces. UI actions are local previews; operations requiring a backend are clearly marked unavailable or demo-only.

## Windows development

Use a standard Windows x64 account with Git, Node 22.12+ on the 22 line, npm, stable Rust MSVC with rustfmt and Clippy, Visual Studio C++ desktop build tools, Windows SDK, and WebView2. The installer embeds the WebView2 offline installer, so end-user setup does not require downloading a runtime. Initial developer builds still require package-registry access.

~~~powershell
npm ci
npm run check
npm test
npm run build
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo clippy --locked --manifest-path src-tauri/Cargo.toml --all-targets --all-features -- -D warnings
cargo test --locked --manifest-path src-tauri/Cargo.toml
npm run tauri -- dev
~~~

The normal app uses the supplied workspace UI and does not open the Sprint 0 proof database. The Windows CI smoke build enables the isolated diagnostic profile only for its throwaway WebView checks.

## Packaging and delivery

On Windows, run `npm run tauri -- build --bundles nsis -- --locked`. The unsigned `.exe` and a `.zip` containing it are written under `src-tauri/target/release/bundle/nsis`. The Windows Actions workflow runs frontend and Rust checks, launches the real WebView twice, and retains both artifacts. The current Linux workspace cannot build or install-test the Windows installer; those lifecycle checks remain unverified until run on a clean Windows 11 x64 machine or VM with networking disabled.

The publisher metadata is **Jael - Created by OTSI Ltd.** No organization-validated Authenticode certificate was supplied, so the installer is unsigned and Windows SmartScreen may warn that the publisher is unknown. Before public release, add the approved organization certificate to a protected signing service and configure trusted timestamping; never commit signing material.

## Local data and uninstall policy

Demo projects, messages, and activity are session-only. Onboarding choices, the optional greeting, completion state, and safe appearance preferences are stored locally in the WebView profile. Uninstall preserves user data by default; this build does not offer a purge option and must not remove user data automatically.
