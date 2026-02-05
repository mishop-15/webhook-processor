use axum::{routing::{post, get},Router};
use sqlx::sqlite::SqlitePool;
use dotenvy::dotenv;
use std::env;
use tower_http::cors::CorsLayer;

mod handlers;
mod utils;
mod models;

#[tokio::main]
async fn main() {
    dotenv().ok();
    let database_url = env::var("DATABASE_URL").expect("DATABASE url must be set");
    let pool = SqlitePool::connect(&database_url).await.unwrap();

    let app = Router::new()
    .route("/webhook", post(handlers::handle_webhook))
    .route("/events", get(handlers::get_events))
    .layer(CorsLayer::permissive())
    .with_state(pool);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();

    println!("server running on local host port 3000");
    axum::serve(listener, app).await.unwrap();

}
