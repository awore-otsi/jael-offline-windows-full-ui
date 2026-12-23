mod foundation;
mod storage;

use foundation::Envelope;
#[cfg(any(test, feature = "smoke"))]
use rusqlite::Connection;
use serde_json::{json, Value};
use std::sync::Mutex;
use storage::{
    ActivityRecord, AppStore, DraftRecord, OnboardingProfile, OnboardingState, Preferences,
    ProjectRecord, StoreError, WorkspaceSnapshot,
};
use tauri::{Emitter, Manager};

#[cfg(any(test, feature = "smoke"))]
fn open_profile(db: &mut Connection) -> rusqlite::Result<i64> {
    let tx = db.transaction()?;
    tx.execute_batch("CREATE TABLE IF NOT EXISTS proof (key INTEGER PRIMARY KEY CHECK(key=1), launches INTEGER NOT NULL);
 INSERT INTO proof VALUES (1,1) ON CONFLICT(key) DO UPDATE SET launches=launches+1;")?;
    let count = tx.query_row("SELECT launches FROM proof WHERE key=1", [], |row| {
        row.get(0)
    })?;
    tx.commit()?;
    Ok(count)
}

struct Proof {
    launches: Option<i64>,
    seq: Mutex<u64>,
}

#[derive(serde::Serialize)]
struct Summary {
    launches: i64,
}

fn reply(label: &str, request: &Value, launches: Option<i64>) -> Envelope<Summary> {
    let (code, category, message) = if label != "main" {
        (
            "ACCESS_DENIED",
            "permission",
            "Only the main window can read this diagnostic.",
        )
    } else if request != &json!({"scope":"sprint0"}) {
        (
            "INVALID_SCOPE",
            "validation",
            "Use the Sprint 0 diagnostic scope.",
        )
    } else if let Some(count) = launches {
        return Envelope::ok(Summary { launches: count });
    } else {
        (
            "PROFILE_UNAVAILABLE",
            "storage",
            "The isolated test profile could not be opened.",
        )
    };
    Envelope::fail(code, category, message)
}

#[tauri::command]
fn diagnostics_get_summary(
    window: tauri::WebviewWindow,
    state: tauri::State<'_, Proof>,
    request: Value,
) -> Envelope<Summary> {
    let result = reply(window.label(), &request, state.launches);
    let mut seq = state.seq.lock().unwrap_or_else(|error| error.into_inner());
    *seq += 1;
    let event = result.event(*seq);
    eprintln!("{event}");
    if window.label() == "main" {
        let _ = window.emit("diagnostics.checked", &event);
    }
    #[cfg(feature = "smoke")]
    if request == json!({"scope":"smoke-finish"}) && window.label() == "main" {
        println!("JAEL_SMOKE_COMPLETE {:?}", state.launches);
        window.app_handle().exit(0);
    }
    result
}

fn store_error<T>(error: StoreError) -> Envelope<T> {
    match error {
        StoreError::Validation => Envelope::fail(
            "VALIDATION_ERROR",
            "validation",
            "The local data request contains invalid fields.",
        ),
        StoreError::NotFound => Envelope::fail(
            "NOT_FOUND",
            "resource",
            "The requested local record was not found.",
        ),
        StoreError::Database => Envelope::fail(
            "PROFILE_UNAVAILABLE",
            "storage",
            "Local application data could not be read or written.",
        ),
    }
}

#[tauri::command]
fn workspace_get_snapshot(state: tauri::State<'_, AppStore>) -> Envelope<WorkspaceSnapshot> {
    match state.snapshot() {
        Ok(snapshot) => Envelope::ok(snapshot),
        Err(error) => store_error(error),
    }
}

#[tauri::command]
fn projects_list(
    state: tauri::State<'_, AppStore>,
    status: Option<String>,
) -> Envelope<Vec<ProjectRecord>> {
    match state.list_projects(status) {
        Ok(projects) => Envelope::ok(projects),
        Err(error) => store_error(error),
    }
}

#[tauri::command]
fn settings_save(
    state: tauri::State<'_, AppStore>,
    preferences: Preferences,
) -> Envelope<Preferences> {
    match state.save_preferences(preferences) {
        Ok(saved) => Envelope::ok(saved),
        Err(error) => store_error(error),
    }
}

#[tauri::command]
fn onboarding_complete(
    state: tauri::State<'_, AppStore>,
    profile: Option<OnboardingProfile>,
) -> Envelope<OnboardingState> {
    match state.finish_onboarding(profile) {
        Ok(onboarding) => Envelope::ok(onboarding),
        Err(error) => store_error(error),
    }
}

#[tauri::command]
fn projects_create(
    state: tauri::State<'_, AppStore>,
    name: String,
    description: String,
) -> Envelope<ProjectRecord> {
    match state.create_project(name, description) {
        Ok(project) => Envelope::ok(project),
        Err(error) => store_error(error),
    }
}

#[tauri::command]
fn projects_open(
    state: tauri::State<'_, AppStore>,
    project_id: String,
) -> Envelope<ProjectRecord> {
    match state.open_project(project_id) {
        Ok(project) => Envelope::ok(project),
        Err(error) => store_error(error),
    }
}

#[tauri::command]
fn projects_rename(
    state: tauri::State<'_, AppStore>,
    project_id: String,
    name: String,
    description: String,
) -> Envelope<ProjectRecord> {
    match state.rename_project(project_id, name, description) {
        Ok(project) => Envelope::ok(project),
        Err(error) => store_error(error),
    }
}

#[tauri::command]
fn projects_set_archived(
    state: tauri::State<'_, AppStore>,
    project_id: String,
    archived: bool,
) -> Envelope<ProjectRecord> {
    match state.set_project_archived(project_id, archived) {
        Ok(project) => Envelope::ok(project),
        Err(error) => store_error(error),
    }
}

#[tauri::command]
fn drafts_save(state: tauri::State<'_, AppStore>, text: String) -> Envelope<DraftRecord> {
    match state.save_draft(text) {
        Ok(draft) => Envelope::ok(draft),
        Err(error) => store_error(error),
    }
}

#[tauri::command]
fn activities_record(
    state: tauri::State<'_, AppStore>,
    category: String,
    message: String,
    status: String,
    progress: Option<u32>,
    duration_ms: Option<u64>,
    demo: bool,
) -> Envelope<ActivityRecord> {
    match state.record_activity(category, message, status, progress, duration_ms, demo) {
        Ok(activity) => Envelope::ok(activity),
        Err(error) => store_error(error),
    }
}

#[tauri::command]
fn activities_control(action: String, activity_id: String) -> Envelope<Value> {
    let _ = activity_id;
    if !["stop", "retry"].contains(&action.as_str()) {
        return Envelope::fail(
            "VALIDATION_ERROR",
            "validation",
            "Choose a supported local activity action.",
        );
    }
    Envelope::fail(
        "NOT_AVAILABLE_YET",
        "capability",
        "Background task execution and control are not available yet.",
    )
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            #[cfg(feature = "smoke")]
            let launches = {
                let dir = app
                    .path()
                    .app_local_data_dir()?
                    .join(
                        foundation::profile(include_str!("../../config/sprint0.json"))
                            .ok_or("Invalid configuration")?,
                    )
                    .join("smoke");
                std::fs::create_dir_all(&dir)
                    .ok()
                    .and_then(|_| Connection::open(dir.join("proof.db")).ok())
                    .and_then(|mut db| open_profile(&mut db).ok())
            };
            #[cfg(not(feature = "smoke"))]
            let launches = None;
            app.manage(Proof {
                launches,
                seq: Mutex::new(0),
            });

            #[cfg(feature = "smoke")]
            let data_dir = app
                .path()
                .app_local_data_dir()?
                .join("proof-v1")
                .join("smoke")
                .join("backend");
            #[cfg(not(feature = "smoke"))]
            let data_dir = app.path().app_local_data_dir()?.join("data-v1");
            app.manage(AppStore::open(&data_dir).map_err(|_| "Local data profile unavailable")?);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            diagnostics_get_summary,
            workspace_get_snapshot,
            projects_list,
            settings_save,
            onboarding_complete,
            projects_create,
            projects_open,
            projects_rename,
            projects_set_archived,
            drafts_save,
            activities_record,
            activities_control
        ])
        .run(tauri::generate_context!())
        .expect("Jael desktop startup failed");
}

#[cfg(test)]
mod tests {
    use super::*;
    use foundation::id;
    use uuid::Uuid;

    fn reply(label: &str, request: &Value, n: Option<i64>) -> Value {
        json!(super::reply(label, request, n))
    }

    #[test]
    fn guards() {
        let valid = json!({"scope":"sprint0"});
        assert_eq!(
            reply("other", &valid, Some(1))["error"]["code"],
            "ACCESS_DENIED"
        );
        let bad = reply(
            "main",
            &json!({"scope":"sprint0","extra":"private_fixture"}),
            Some(1),
        );
        assert_eq!(bad["error"]["code"], "INVALID_SCOPE");
        assert!(!bad.to_string().contains("private_fixture"));
        assert_eq!(
            reply("main", &valid, None)["error"]["code"],
            "PROFILE_UNAVAILABLE"
        );
        let ok = reply("main", &valid, Some(2));
        assert_eq!(ok["data"]["launches"], 2);
        assert_eq!(
            Uuid::parse_str(ok["requestId"].as_str().unwrap())
                .unwrap()
                .get_version_num(),
            7
        );
    }

    #[test]
    fn relaunch() {
        let path = std::env::temp_dir().join(id());
        for n in 1..=2 {
            assert_eq!(
                open_profile(&mut Connection::open(&path).unwrap()).unwrap(),
                n
            );
        }
        std::fs::remove_file(path).unwrap();
    }

    #[test]
    fn task_controls_never_claim_success_without_a_worker() {
        for action in ["stop", "retry"] {
            let response = json!(activities_control(action.into(), "task".into()));
            assert_eq!(response["success"], false);
            assert_eq!(response["error"]["code"], "NOT_AVAILABLE_YET");
        }
    }
}
