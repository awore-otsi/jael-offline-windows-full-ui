mod foundation;
use foundation::Envelope;
#[cfg(any(test, feature = "smoke"))]
use rusqlite::Connection;
use serde_json::{json, Value};
use std::sync::Mutex;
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
    let mut seq = state.seq.lock().unwrap_or_else(|e| e.into_inner());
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
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![diagnostics_get_summary])
        .run(tauri::generate_context!())
        .expect("Jael desktop startup failed");
}
#[cfg(test)]
mod tests {
    use super::*;
    use foundation::id;
    use uuid::Uuid;
    fn reply(label: &str, r: &Value, n: Option<i64>) -> Value {
        json!(super::reply(label, r, n))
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
}
