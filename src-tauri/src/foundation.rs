use chrono::{SecondsFormat, Utc};
#[cfg(any(test, feature = "smoke"))]
use serde::Deserialize;
use serde::Serialize;
use serde_json::{json, Value};
use uuid::Uuid;

#[cfg(any(test, feature = "smoke"))]
#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Config {
    schema_version: u32,
    profile: String,
}

#[cfg(any(test, feature = "smoke"))]
pub fn profile(config: &str) -> Option<String> {
    let c: Config = serde_json::from_str(config).ok()?;
    (c.schema_version == 1 && c.profile == "proof-v1").then_some(c.profile)
}
pub fn id() -> String {
    Uuid::now_v7().to_string()
}
fn now() -> String {
    Utc::now().to_rfc3339_opts(SecondsFormat::Millis, true)
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Failure {
    code: &'static str,
    category: &'static str,
    message: &'static str,
    retryable: bool,
}
#[derive(Serialize)]
#[serde(untagged, rename_all_fields = "camelCase")]
pub enum Envelope<T> {
    Ok {
        success: bool,
        data: T,
        request_id: String,
        completed_at: String,
    },
    Err {
        success: bool,
        error: Failure,
        request_id: String,
        occurred_at: String,
    },
}
impl<T> Envelope<T> {
    pub fn ok(data: T) -> Self {
        Self::Ok {
            success: true,
            data,
            request_id: id(),
            completed_at: now(),
        }
    }
    pub fn fail(code: &'static str, category: &'static str, message: &'static str) -> Self {
        Self::Err {
            success: false,
            error: Failure {
                code,
                category,
                message,
                retryable: false,
            },
            request_id: id(),
            occurred_at: now(),
        }
    }
    pub fn event(&self, seq: u64) -> Value {
        let (key, ok) = match self {
            Self::Ok { request_id, .. } => (request_id, true),
            Self::Err { request_id, .. } => (request_id, false),
        };
        json!({"eventId":id(),"eventName":"diagnostics.checked","eventVersion":1,"occurredAt":now(),"sequenceNumber":seq,"correlationId":key,"payload":{"success":ok}})
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn config_is_closed() {
        assert!(profile(include_str!("../../config/sprint0.json")).is_some());
        assert!(profile(r#"{"schemaVersion":1,"profile":"../user"}"#).is_none());
        assert!(profile("{}").is_none());
    }
    #[test]
    fn no_payload_in_event() {
        let result = Envelope::ok("private_fixture");
        let a = result.event(1);
        let b = result.event(2);
        assert_ne!(a["eventId"], b["eventId"]);
        assert_eq!(a["correlationId"], json!(result)["requestId"]);
        assert_eq!(b["sequenceNumber"], 2);
        assert!(!a.to_string().contains("private_fixture"));
    }
}
