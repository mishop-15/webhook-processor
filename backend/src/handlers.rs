use axum::{ body::Bytes, extract::{State}, http::{StatusCode, HeaderMap}, response::IntoResponse,Json,};
use crate::{models::WebhookPayload, utils::verify_signature};
use sqlx::SqlitePool;
use std::env;

#[axum::debug_handler]
pub async fn handle_webhook(State(pool): State<SqlitePool>,header:HeaderMap, body: Bytes)-> impl IntoResponse{
    let event_type = header.get("x-github-event").and_then(|h| h.to_str().ok()).unwrap_or("unknown");
    let my_secret = env::var("WEBHOOK_SECRET").expect("webhoook secret must be set");
    let signature = header.get("x-hub-signature-256").and_then(|h| h.to_str().ok());
    let is_valid = match signature {
        Some(sig) => verify_signature(&my_secret, sig, &body),
        None => false, 
    };
    if !is_valid {
        return (StatusCode::UNAUTHORIZED, "Invalid Signature");
    }
    match serde_json::from_slice::<WebhookPayload>(&body){
        Ok(payload) => {
            println!("{}", payload.repository.full_name);
            let payload_str = serde_json::to_string(&payload).unwrap_or_default();
            let result = sqlx::query!(
                "INSERT INTO events (repo_name, sender, event_type, payload) VALUES (?, ?, ?, ?)",
                payload.repository.name,
                payload.sender.login,
                event_type, 
                payload_str
            )
            .execute(&pool) 
            .await;
            match result {
                Ok(_) => (StatusCode::OK, "received"),
                Err(e) => {
                    println!("Database Error: {}", e);
                    (StatusCode::INTERNAL_SERVER_ERROR, "Failed to save")
                }
            }
        },
        Err(e) => {
            println!("failed to parse Json: {}", e);
            (StatusCode::BAD_REQUEST, "Invalid Json body")
        }
    }
}   

pub async fn get_events(State(pool): State<SqlitePool>) -> impl IntoResponse {
    let result = sqlx::query_as::<_, crate::models::Event>(
        "SELECT id, repo_name, sender, event_type, created_at FROM events ORDER BY id DESC LIMIT 10"
    )
    .fetch_all(&pool)
    .await;
    match result {
        Ok(events) => (StatusCode::OK, Json(events)).into_response(),
        Err(e) => {
            println!("Query Error: {}", e);
            (StatusCode::INTERNAL_SERVER_ERROR, "Failed to fetch events").into_response()
        }
    }
}