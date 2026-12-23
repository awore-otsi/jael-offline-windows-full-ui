# ADR 0001 · Isolated desktop proof

Scope is limited to M0 evidence. React and TypeScript in src/ call one Tauri 2 command in src-tauri/src/main.rs. The Rust foundation module owns response metadata, profile configuration and event construction. The frontend contract lives in src/App.tsx. Test files and Rust unit modules exercise their respective boundaries. Configuration is compiled from config/sprint0.json. No per-machine environment file is required.

## Command contract

Only the main webview may invoke diagnostics_get_summary successfully. The request has exactly one field called scope with value sprint0. No caller supplies a storage path. A successful result carries data.launches, requestId and completedAt. Failure has error.code, category, message, retryable and top-level occurredAt and requestId. Return INVALID_SCOPE for malformed scope, ACCESS_DENIED for an unauthorized label and PROFILE_UNAVAILABLE for failed storage. Transport rejection is reported separately by the renderer.

UUIDv7 identifies requests and events. UTC timestamps use RFC 3339 with milliseconds. diagnostics.checked version 1 carries a per-process sequence number and request correlation. The logging surface includes outcome metadata only. Never log user inputs. The window check demonstrates policy enforcement for a non-sensitive proof. Production owner enrollment, resource grants and audit retention remain future work.

## Persistence and isolation

The ai.jael.sprint0 local data directory contains proof-v1/proof.db. SQLite increments a counter in one transaction on host startup. The smoke feature adds a separate smoke directory and a test-only exit signal. Enable it together with VITE_SMOKE=1 only in CI. The unsigned proof uses a temporary engineering icon and identifier. It must never migrate, open or modify a production profile.

The production store, navigation, Home, onboarding and model routing remain outside this proof.
