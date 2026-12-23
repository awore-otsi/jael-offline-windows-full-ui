use crate::foundation::id;
use chrono::{SecondsFormat, Utc};
use rusqlite::{params, Connection, Row};
use serde::{Deserialize, Serialize};
use std::path::Path;
use std::sync::{Mutex, MutexGuard};

fn now() -> String {
    Utc::now().to_rfc3339_opts(SecondsFormat::Millis, true)
}

#[derive(Debug)]
pub enum StoreError {
    Validation,
    NotFound,
    Database,
}

impl From<rusqlite::Error> for StoreError {
    fn from(_: rusqlite::Error) -> Self {
        Self::Database
    }
}

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Preferences {
    pub theme: String,
    pub density: String,
    pub reduce_motion: bool,
}

impl Default for Preferences {
    fn default() -> Self {
        Self {
            theme: "dark".into(),
            density: "comfortable".into(),
            reduce_motion: false,
        }
    }
}

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OnboardingProfile {
    pub display_name: String,
    pub personal_greeting: bool,
    pub selected_goals: Vec<String>,
    pub experience: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WorkspaceRecord {
    pub id: String,
    pub name: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectRecord {
    pub id: String,
    pub name: String,
    pub description: String,
    pub status: String,
    pub demo: bool,
    pub created_at: String,
    pub updated_at: String,
    pub last_opened_at: Option<String>,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ActivityRecord {
    pub id: String,
    pub category: String,
    pub message: String,
    pub status: String,
    pub progress: Option<u32>,
    pub duration_ms: Option<u64>,
    pub demo: bool,
    pub created_at: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DraftRecord {
    pub id: String,
    pub text: String,
    pub demo: bool,
    pub created_at: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct KnowledgePlaceholder {
    pub id: String,
    pub title: String,
    pub description: String,
    pub status: String,
    pub demo: bool,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OnboardingState {
    pub complete: bool,
    pub profile: Option<OnboardingProfile>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WorkspaceSnapshot {
    pub workspace: WorkspaceRecord,
    pub preferences: Preferences,
    pub onboarding: OnboardingState,
    pub projects: Vec<ProjectRecord>,
    pub activities: Vec<ActivityRecord>,
    pub drafts: Vec<DraftRecord>,
    pub knowledge: Vec<KnowledgePlaceholder>,
}

pub struct AppStore {
    connection: Mutex<Connection>,
}

impl AppStore {
    pub fn open(data_dir: &Path) -> Result<Self, StoreError> {
        std::fs::create_dir_all(data_dir).map_err(|_| StoreError::Database)?;
        let connection = Connection::open(data_dir.join("jael.db"))?;
        connection.busy_timeout(std::time::Duration::from_secs(5))?;
        connection.execute_batch(
            "PRAGMA foreign_keys = ON;
             PRAGMA journal_mode = WAL;
             CREATE TABLE IF NOT EXISTS workspace (
                 id TEXT PRIMARY KEY,
                 name TEXT NOT NULL,
                 created_at TEXT NOT NULL,
                 updated_at TEXT NOT NULL
             );
             CREATE TABLE IF NOT EXISTS settings (
                 id INTEGER PRIMARY KEY CHECK (id = 1),
                 theme TEXT NOT NULL,
                 density TEXT NOT NULL,
                 reduce_motion INTEGER NOT NULL CHECK (reduce_motion IN (0, 1)),
                 updated_at TEXT NOT NULL
             );
             CREATE TABLE IF NOT EXISTS onboarding (
                 id INTEGER PRIMARY KEY CHECK (id = 1),
                 complete INTEGER NOT NULL CHECK (complete IN (0, 1)),
                 profile_json TEXT,
                 updated_at TEXT NOT NULL
             );
             CREATE TABLE IF NOT EXISTS projects (
                 id TEXT PRIMARY KEY,
                 name TEXT NOT NULL,
                 description TEXT NOT NULL,
                 status TEXT NOT NULL CHECK (status IN ('active', 'archived')),
                 demo INTEGER NOT NULL CHECK (demo IN (0, 1)),
                 created_at TEXT NOT NULL,
                 updated_at TEXT NOT NULL,
                 last_opened_at TEXT
             );
             CREATE TABLE IF NOT EXISTS activities (
                 id TEXT PRIMARY KEY,
                 category TEXT NOT NULL,
                 message TEXT NOT NULL,
                 status TEXT NOT NULL,
                 progress INTEGER,
                 duration_ms INTEGER,
                 demo INTEGER NOT NULL CHECK (demo IN (0, 1)),
                 created_at TEXT NOT NULL
             );
             CREATE TABLE IF NOT EXISTS drafts (
                 id TEXT PRIMARY KEY,
                 text TEXT NOT NULL,
                 demo INTEGER NOT NULL CHECK (demo IN (0, 1)),
                 created_at TEXT NOT NULL
             );
             CREATE TABLE IF NOT EXISTS knowledge_placeholders (
                 id TEXT PRIMARY KEY,
                 title TEXT NOT NULL,
                 description TEXT NOT NULL,
                 status TEXT NOT NULL,
                 demo INTEGER NOT NULL CHECK (demo IN (0, 1))
             );
             CREATE INDEX IF NOT EXISTS activities_created_at_idx ON activities(created_at DESC);
             CREATE INDEX IF NOT EXISTS projects_status_updated_idx ON projects(status, updated_at DESC);",
        )?;
        Self::seed_defaults(&connection)?;
        Ok(Self {
            connection: Mutex::new(connection),
        })
    }

    fn lock(&self) -> Result<MutexGuard<'_, Connection>, StoreError> {
        self.connection.lock().map_err(|_| StoreError::Database)
    }

    fn seed_defaults(connection: &Connection) -> Result<(), StoreError> {
        let timestamp = now();
        connection.execute(
            "INSERT OR IGNORE INTO workspace (id, name, created_at, updated_at) VALUES ('personal', 'Personal workspace', ?1, ?1)",
            [&timestamp],
        )?;
        connection.execute(
            "INSERT OR IGNORE INTO settings (id, theme, density, reduce_motion, updated_at) VALUES (1, 'dark', 'comfortable', 0, ?1)",
            [&timestamp],
        )?;
        connection.execute(
            "INSERT OR IGNORE INTO onboarding (id, complete, profile_json, updated_at) VALUES (1, 0, NULL, ?1)",
            [&timestamp],
        )?;
        for (id, name, description) in [
            ("coastal-access", "Coastal access", "Sample planning workspace"),
            ("field-notes", "Field notes", "Illustrative local research notes"),
        ] {
            connection.execute(
                "INSERT OR IGNORE INTO projects (id, name, description, status, demo, created_at, updated_at, last_opened_at) VALUES (?1, ?2, ?3, 'active', 1, ?4, ?4, NULL)",
                params![id, name, description, timestamp],
            )?;
        }
        for (id, title, description) in [
            ("supported-formats", "Supported formats", "Format support is a product placeholder; no parser is connected."),
            ("import-boundary", "Import boundary", "Files are not read, copied, uploaded, or indexed by this placeholder."),
            ("version-history", "Version history", "No file versions are stored in the current local backend."),
            ("provenance", "Provenance", "Resource provenance is illustrative until a local knowledge index exists."),
            ("exclusions", "Exclusions", "No excluded files or folders are registered."),
            ("export-rules", "Export rules", "Export is not implemented; no files will be created."),
        ] {
            connection.execute(
                "INSERT OR IGNORE INTO knowledge_placeholders (id, title, description, status, demo) VALUES (?1, ?2, ?3, 'placeholder', 1)",
                params![id, title, description],
            )?;
        }
        Ok(())
    }

    pub fn snapshot(&self) -> Result<WorkspaceSnapshot, StoreError> {
        let connection = self.lock()?;
        let workspace = connection.query_row(
            "SELECT id, name, created_at, updated_at FROM workspace WHERE id = 'personal'",
            [],
            workspace_from_row,
        )?;
        let preferences = connection.query_row(
            "SELECT theme, density, reduce_motion FROM settings WHERE id = 1",
            [],
            |row| {
                Ok(Preferences {
                    theme: row.get(0)?,
                    density: row.get(1)?,
                    reduce_motion: row.get(2)?,
                })
            },
        )?;
        let onboarding = connection.query_row(
            "SELECT complete, profile_json FROM onboarding WHERE id = 1",
            [],
            |row| {
                let complete: bool = row.get(0)?;
                let profile_json: Option<String> = row.get(1)?;
                let profile = profile_json
                    .map(|value| serde_json::from_str(&value))
                    .transpose()
                    .map_err(|error| {
                        rusqlite::Error::FromSqlConversionFailure(
                            1,
                            rusqlite::types::Type::Text,
                            Box::new(error),
                        )
                    })?;
                Ok(OnboardingState { complete, profile })
            },
        )?;
        Ok(WorkspaceSnapshot {
            workspace,
            preferences,
            onboarding,
            projects: query_projects(&connection)?,
            activities: query_activities(&connection)?,
            drafts: query_drafts(&connection)?,
            knowledge: query_knowledge(&connection)?,
        })
    }

    pub fn list_projects(&self, status: Option<String>) -> Result<Vec<ProjectRecord>, StoreError> {
        if status
            .as_deref()
            .is_some_and(|value| !["active", "archived"].contains(&value))
        {
            return Err(StoreError::Validation);
        }
        let connection = self.lock()?;
        query_projects_by_status(&connection, status.as_deref()).map_err(StoreError::from)
    }

    pub fn save_preferences(&self, preferences: Preferences) -> Result<Preferences, StoreError> {
        if !["dark", "light"].contains(&preferences.theme.as_str())
            || !["comfortable", "compact"].contains(&preferences.density.as_str())
        {
            return Err(StoreError::Validation);
        }
        let connection = self.lock()?;
        connection.execute(
            "UPDATE settings SET theme = ?1, density = ?2, reduce_motion = ?3, updated_at = ?4 WHERE id = 1",
            params![preferences.theme, preferences.density, preferences.reduce_motion, now()],
        )?;
        Ok(preferences)
    }

    pub fn finish_onboarding(
        &self,
        profile: Option<OnboardingProfile>,
    ) -> Result<OnboardingState, StoreError> {
        if let Some(value) = &profile {
            let allowed_goals = ["Research", "Design", "Code", "Build apps"];
            if value.display_name.chars().count() > 48
                || !["Exploring", "Focused projects", "Building with code"]
                    .contains(&value.experience.as_str())
                || value.selected_goals.iter().any(|goal| !allowed_goals.contains(&goal.as_str()))
                || value.selected_goals.len() > allowed_goals.len()
            {
                return Err(StoreError::Validation);
            }
        }
        let profile_json = profile
            .as_ref()
            .map(serde_json::to_string)
            .transpose()
            .map_err(|_| StoreError::Validation)?;
        let connection = self.lock()?;
        connection.execute(
            "UPDATE onboarding SET complete = 1, profile_json = ?1, updated_at = ?2 WHERE id = 1",
            params![profile_json, now()],
        )?;
        Ok(OnboardingState {
            complete: true,
            profile,
        })
    }

    pub fn create_project(
        &self,
        name: String,
        description: String,
    ) -> Result<ProjectRecord, StoreError> {
        let name = name.trim().to_owned();
        let description = description.trim().to_owned();
        validate_project_fields(&name, &description)?;
        let mut connection = self.lock()?;
        let transaction = connection.transaction()?;
        let timestamp = now();
        let project_id = id();
        transaction.execute(
            "INSERT INTO projects (id, name, description, status, demo, created_at, updated_at, last_opened_at) VALUES (?1, ?2, ?3, 'active', 0, ?4, ?4, NULL)",
            params![project_id, name, description, timestamp],
        )?;
        let project = transaction.query_row(
            "SELECT id, name, description, status, demo, created_at, updated_at, last_opened_at FROM projects WHERE id = ?1",
            [&project_id],
            project_from_row,
        )?;
        transaction.commit()?;
        Ok(project)
    }

    pub fn open_project(&self, project_id: String) -> Result<ProjectRecord, StoreError> {
        let connection = self.lock()?;
        let timestamp = now();
        let updated = connection.execute(
            "UPDATE projects SET last_opened_at = ?1 WHERE id = ?2",
            params![timestamp, project_id],
        )?;
        if updated == 0 {
            return Err(StoreError::NotFound);
        }
        connection
            .query_row(
                "SELECT id, name, description, status, demo, created_at, updated_at, last_opened_at FROM projects WHERE id = ?1",
                [project_id],
                project_from_row,
            )
            .map_err(StoreError::from)
    }

    pub fn rename_project(
        &self,
        project_id: String,
        name: String,
        description: String,
    ) -> Result<ProjectRecord, StoreError> {
        let name = name.trim().to_owned();
        let description = description.trim().to_owned();
        validate_project_fields(&name, &description)?;
        let connection = self.lock()?;
        let updated = connection.execute(
            "UPDATE projects SET name = ?1, description = ?2, updated_at = ?3 WHERE id = ?4",
            params![name, description, now(), project_id],
        )?;
        if updated == 0 {
            return Err(StoreError::NotFound);
        }
        connection
            .query_row(
                "SELECT id, name, description, status, demo, created_at, updated_at, last_opened_at FROM projects WHERE id = ?1",
                [project_id],
                project_from_row,
            )
            .map_err(StoreError::from)
    }

    pub fn set_project_archived(
        &self,
        project_id: String,
        archived: bool,
    ) -> Result<ProjectRecord, StoreError> {
        let connection = self.lock()?;
        let updated = connection.execute(
            "UPDATE projects SET status = ?1, updated_at = ?2 WHERE id = ?3",
            params![if archived { "archived" } else { "active" }, now(), project_id],
        )?;
        if updated == 0 {
            return Err(StoreError::NotFound);
        }
        connection
            .query_row(
                "SELECT id, name, description, status, demo, created_at, updated_at, last_opened_at FROM projects WHERE id = ?1",
                [project_id],
                project_from_row,
            )
            .map_err(StoreError::from)
    }

    pub fn save_draft(&self, text: String) -> Result<DraftRecord, StoreError> {
        let text = text.trim();
        if text.is_empty() || text.chars().count() > 20_000 {
            return Err(StoreError::Validation);
        }
        let connection = self.lock()?;
        let draft = DraftRecord {
            id: id(),
            text: text.to_owned(),
            demo: true,
            created_at: now(),
        };
        connection.execute(
            "INSERT INTO drafts (id, text, demo, created_at) VALUES (?1, ?2, 1, ?3)",
            params![draft.id, draft.text, draft.created_at],
        )?;
        Ok(draft)
    }

    pub fn record_activity(
        &self,
        category: String,
        message: String,
        status: String,
        progress: Option<u32>,
        duration_ms: Option<u64>,
        demo: bool,
    ) -> Result<ActivityRecord, StoreError> {
        if !["workspace", "project", "conversation", "settings", "task"]
            .contains(&category.as_str())
            || message.trim().is_empty()
            || message.chars().count() > 240
            || !["complete", "queued", "running", "stopped", "failed", "unavailable"]
                .contains(&status.as_str())
            || progress.is_some_and(|value| value > 100)
            || duration_ms.is_some_and(|value| value > i64::MAX as u64)
        {
            return Err(StoreError::Validation);
        }
        let activity = ActivityRecord {
            id: id(),
            category,
            message: message.trim().to_owned(),
            status,
            progress,
            duration_ms,
            demo,
            created_at: now(),
        };
        let connection = self.lock()?;
        connection.execute(
            "INSERT INTO activities (id, category, message, status, progress, duration_ms, demo, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
            params![activity.id, activity.category, activity.message, activity.status, activity.progress, activity.duration_ms.map(|value| value as i64), activity.demo, activity.created_at],
        )?;
        Ok(activity)
    }
}

fn validate_project_fields(name: &str, description: &str) -> Result<(), StoreError> {
    let name_length = name.trim().chars().count();
    if name_length == 0 || name_length > 100 || description.chars().count() > 500 {
        return Err(StoreError::Validation);
    }
    Ok(())
}

fn workspace_from_row(row: &Row<'_>) -> rusqlite::Result<WorkspaceRecord> {
    Ok(WorkspaceRecord {
        id: row.get(0)?,
        name: row.get(1)?,
        created_at: row.get(2)?,
        updated_at: row.get(3)?,
    })
}

fn project_from_row(row: &Row<'_>) -> rusqlite::Result<ProjectRecord> {
    Ok(ProjectRecord {
        id: row.get(0)?,
        name: row.get(1)?,
        description: row.get(2)?,
        status: row.get(3)?,
        demo: row.get(4)?,
        created_at: row.get(5)?,
        updated_at: row.get(6)?,
        last_opened_at: row.get(7)?,
    })
}

fn query_projects(connection: &Connection) -> rusqlite::Result<Vec<ProjectRecord>> {
    query_projects_by_status(connection, None)
}

fn query_projects_by_status(
    connection: &Connection,
    status: Option<&str>,
) -> rusqlite::Result<Vec<ProjectRecord>> {
    let mut statement = connection.prepare(
        "SELECT id, name, description, status, demo, created_at, updated_at, last_opened_at FROM projects WHERE (?1 IS NULL OR status = ?1) ORDER BY status, updated_at DESC",
    )?;
    let rows = statement.query_map([status], project_from_row)?;
    rows.collect::<rusqlite::Result<Vec<_>>>()
}

fn query_activities(connection: &Connection) -> rusqlite::Result<Vec<ActivityRecord>> {
    let mut statement = connection.prepare(
        "SELECT id, category, message, status, progress, duration_ms, demo, created_at FROM activities ORDER BY created_at DESC LIMIT 200",
    )?;
    let rows = statement.query_map([], |row| {
        let duration_ms: Option<i64> = row.get(5)?;
        Ok(ActivityRecord {
            id: row.get(0)?,
            category: row.get(1)?,
            message: row.get(2)?,
            status: row.get(3)?,
            progress: row.get(4)?,
            duration_ms: duration_ms.and_then(|value| u64::try_from(value).ok()),
            demo: row.get(6)?,
            created_at: row.get(7)?,
        })
    })?;
    rows.collect::<rusqlite::Result<Vec<_>>>()
}

fn query_drafts(connection: &Connection) -> rusqlite::Result<Vec<DraftRecord>> {
    let mut statement = connection.prepare(
        "SELECT id, text, demo, created_at FROM drafts ORDER BY created_at DESC LIMIT 200",
    )?;
    let rows = statement.query_map([], |row| {
        Ok(DraftRecord {
            id: row.get(0)?,
            text: row.get(1)?,
            demo: row.get(2)?,
            created_at: row.get(3)?,
        })
    })?;
    rows.collect::<rusqlite::Result<Vec<_>>>()
}

fn query_knowledge(connection: &Connection) -> rusqlite::Result<Vec<KnowledgePlaceholder>> {
    let mut statement = connection.prepare(
        "SELECT id, title, description, status, demo FROM knowledge_placeholders ORDER BY rowid",
    )?;
    let rows = statement.query_map([], |row| {
        Ok(KnowledgePlaceholder {
            id: row.get(0)?,
            title: row.get(1)?,
            description: row.get(2)?,
            status: row.get(3)?,
            demo: row.get(4)?,
        })
    })?;
    rows.collect::<rusqlite::Result<Vec<_>>>()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn test_store() -> (AppStore, std::path::PathBuf) {
        let path = std::env::temp_dir().join(format!("jael-{}", id()));
        let store = AppStore::open(&path).unwrap();
        (store, path)
    }

    #[test]
    fn records_survive_reopening_and_archive_is_reversible() {
        let (store, path) = test_store();
        let project = store
            .create_project("Persisted workspace".into(), "Local record".into())
            .unwrap();
        let renamed = store
            .rename_project(
                project.id.clone(),
                "Renamed workspace".into(),
                "Updated local record".into(),
            )
            .unwrap();
        assert_eq!(renamed.name, "Renamed workspace");
        assert!(store.open_project(project.id.clone()).unwrap().last_opened_at.is_some());
        store
            .set_project_archived(project.id.clone(), true)
            .unwrap();
        assert_eq!(store.list_projects(Some("archived".into())).unwrap().len(), 1);
        drop(store);
        let reopened = AppStore::open(&path).unwrap();
        let snapshot = reopened.snapshot().unwrap();
        let saved = snapshot
            .projects
            .iter()
            .find(|item| item.id == project.id)
            .unwrap();
        assert_eq!(saved.status, "archived");
        assert!(!saved.demo);
        reopened
            .set_project_archived(project.id.clone(), false)
            .unwrap();
        assert_eq!(
            reopened
                .snapshot()
                .unwrap()
                .projects
                .iter()
                .find(|item| item.id == project.id)
                .unwrap()
                .status,
            "active"
        );
        drop(reopened);
        std::fs::remove_dir_all(path).unwrap();
    }

    #[test]
    fn settings_and_onboarding_are_validated_and_persisted() {
        let (store, path) = test_store();
        let preferences = Preferences {
            theme: "light".into(),
            density: "compact".into(),
            reduce_motion: true,
        };
        store.save_preferences(preferences).unwrap();
        let profile = OnboardingProfile {
            display_name: "Jael user".into(),
            personal_greeting: true,
            selected_goals: vec!["Research".into()],
            experience: "Exploring".into(),
        };
        store.finish_onboarding(Some(profile)).unwrap();
        assert!(store.snapshot().unwrap().onboarding.complete);
        assert_eq!(store.snapshot().unwrap().preferences.theme, "light");
        assert!(store
            .save_preferences(Preferences {
                theme: "remote".into(),
                ..Preferences::default()
            })
            .is_err());
        drop(store);
        std::fs::remove_dir_all(path).unwrap();
    }

    #[test]
    fn activity_and_drafts_are_local_records_and_inputs_are_bounded() {
        let (store, path) = test_store();
        let draft = store.save_draft("A private draft".into()).unwrap();
        assert!(draft.demo);
        let activity = store
            .record_activity(
                "conversation".into(),
                "Saved a local draft".into(),
                "complete".into(),
                Some(100),
                Some(12),
                true,
            )
            .unwrap();
        let snapshot = store.snapshot().unwrap();
        assert_eq!(snapshot.drafts[0].id, draft.id);
        assert_eq!(snapshot.activities[0].id, activity.id);
        assert!(store.save_draft("  ".into()).is_err());
        drop(store);
        std::fs::remove_dir_all(path).unwrap();
    }
}
