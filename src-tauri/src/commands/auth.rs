use bcrypt::{hash, verify, DEFAULT_COST};
use tauri::State;
use uuid::Uuid;

use crate::db::connection::DbState;
use crate::models::user::User;

#[tauri::command]
pub fn register(
    db: State<DbState>,
    username: String,
    email: String,
    password: String,
) -> Result<User, String> {
    let conn = db.0.lock().map_err(|e| e.to_string())?;
    let id = Uuid::new_v4().to_string();
    let password_hash = hash(password, DEFAULT_COST).map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT INTO users (id, username, email, password_hash) VALUES (?1, ?2, ?3, ?4)",
        (&id, &username, &email, &password_hash),
    )
    .map_err(|e| e.to_string())?;

    let user = conn
        .query_row("SELECT * FROM users WHERE id = ?1", [&id], |row| {
            Ok(User {
                id: row.get(0)?,
                username: row.get(1)?,
                email: row.get(2)?,
                password_hash: row.get(3)?,
                display_name: row.get(4)?,
                language: row.get(5)?,
                created_at: row.get(6)?,
                updated_at: row.get(7)?,
            })
        })
        .map_err(|e| e.to_string())?;

    Ok(user)
}

#[tauri::command]
pub fn login(db: State<DbState>, email: String, password: String) -> Result<User, String> {
    let conn = db.0.lock().map_err(|e| e.to_string())?;

    let user = conn
        .query_row("SELECT * FROM users WHERE email = ?1", [&email], |row| {
            Ok(User {
                id: row.get(0)?,
                username: row.get(1)?,
                email: row.get(2)?,
                password_hash: row.get(3)?,
                display_name: row.get(4)?,
                language: row.get(5)?,
                created_at: row.get(6)?,
                updated_at: row.get(7)?,
            })
        })
        .map_err(|_| "Invalid email or password".to_string())?;

    if verify(&password, &user.password_hash).map_err(|e| e.to_string())? {
        Ok(user)
    } else {
        Err("Invalid email or password".to_string())
    }
}
