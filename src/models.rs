use serde::{Deserialize, Serialize};
use sqlx::FromRow;

#[derive( Deserialize, Debug, Serialize)]
pub struct Repository {
    pub name: String,
    pub full_name: String,
}
#[derive( Deserialize, Debug, Serialize)]
pub struct Sender {
    pub login: String,
}

#[derive(Deserialize, Debug, Serialize)]
pub struct WebhookPayload{
    pub ref_name: Option<String>,
    pub repository: Repository,
    pub sender: Sender
}

#[derive(Serialize, FromRow, Debug)]
pub struct Event {
    pub id: i64,
    pub repo_name: String,
    pub sender: String,
    pub event_type: String,
    pub created_at: chrono::NaiveDateTime,
}