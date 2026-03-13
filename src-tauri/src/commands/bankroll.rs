use tauri::State;
use uuid::Uuid;

use crate::db::connection::DbState;
use crate::models::bankroll::Bankroll;

#[tauri::command]
pub fn list_bankrolls(db: State<DbState>, user_id: String) -> Result<Vec<Bankroll>, String> {
    let conn = db.0.lock().map_err(|e| e.to_string())?;

    let mut stmt = conn
        .prepare("SELECT * FROM bankrolls WHERE user_id = ?1 ORDER BY created_at DESC")
        .map_err(|e| e.to_string())?;

    let bankrolls = stmt
        .query_map([&user_id], |row| {
            Ok(Bankroll {
                id: row.get(0)?,
                user_id: row.get(1)?,
                name: row.get(2)?,
                description: row.get(3)?,
                initial_capital: row.get(4)?,
                current_balance: row.get(5)?,
                currency: row.get(6)?,
                is_public: row.get::<_, i32>(7)? != 0,
                share_token: row.get(8)?,
                created_at: row.get(9)?,
                updated_at: row.get(10)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(bankrolls)
}

#[tauri::command]
pub fn create_bankroll(
    db: State<DbState>,
    user_id: String,
    name: String,
    initial_capital: f64,
    currency: String,
    description: Option<String>,
) -> Result<Bankroll, String> {
    let conn = db.0.lock().map_err(|e| e.to_string())?;
    let id = Uuid::new_v4().to_string();

    conn.execute(
        "INSERT INTO bankrolls (id, user_id, name, description, initial_capital, current_balance, currency) VALUES (?1, ?2, ?3, ?4, ?5, ?5, ?6)",
        (&id, &user_id, &name, &description, &initial_capital, &currency),
    )
    .map_err(|e| e.to_string())?;

    let bankroll = conn
        .query_row("SELECT * FROM bankrolls WHERE id = ?1", [&id], |row| {
            Ok(Bankroll {
                id: row.get(0)?,
                user_id: row.get(1)?,
                name: row.get(2)?,
                description: row.get(3)?,
                initial_capital: row.get(4)?,
                current_balance: row.get(5)?,
                currency: row.get(6)?,
                is_public: row.get::<_, i32>(7)? != 0,
                share_token: row.get(8)?,
                created_at: row.get(9)?,
                updated_at: row.get(10)?,
            })
        })
        .map_err(|e| e.to_string())?;

    Ok(bankroll)
}
