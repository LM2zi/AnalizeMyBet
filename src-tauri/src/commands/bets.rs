use tauri::State;
use uuid::Uuid;

use crate::db::connection::DbState;
use crate::models::bet::Bet;

#[tauri::command]
pub fn list_bets(db: State<DbState>, bankroll_id: String) -> Result<Vec<Bet>, String> {
    let conn = db.0.lock().map_err(|e| e.to_string())?;

    let mut stmt = conn
        .prepare("SELECT * FROM bets WHERE bankroll_id = ?1 ORDER BY created_at DESC")
        .map_err(|e| e.to_string())?;

    let bets = stmt
        .query_map([&bankroll_id], |row| {
            Ok(Bet {
                id: row.get(0)?,
                bankroll_id: row.get(1)?,
                user_id: row.get(2)?,
                bet_type: row.get(3)?,
                bet_direction: row.get(4)?,
                stake: row.get(5)?,
                odds: row.get(6)?,
                closing_odds: row.get(7)?,
                potential_gain: row.get(8)?,
                result: row.get(9)?,
                profit_loss: row.get(10)?,
                bookmaker_id: row.get(11)?,
                category_id: row.get(12)?,
                competition_id: row.get(13)?,
                bet_subtype: row.get(14)?,
                tipster_id: row.get(15)?,
                is_live: row.get::<_, i32>(16)? != 0,
                is_freebet: row.get::<_, i32>(17)? != 0,
                is_cashout: row.get::<_, i32>(18)? != 0,
                win_bonus: row.get(19)?,
                commission: row.get(20)?,
                is_each_way: row.get::<_, i32>(21)? != 0,
                system_type: row.get(22)?,
                description: row.get(23)?,
                event_date: row.get(24)?,
                settled_at: row.get(25)?,
                created_at: row.get(26)?,
                updated_at: row.get(27)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(bets)
}

#[tauri::command]
pub fn create_bet(
    db: State<DbState>,
    bankroll_id: String,
    user_id: String,
    bet_type: String,
    bet_direction: String,
    stake: f64,
    odds: f64,
    description: Option<String>,
) -> Result<Bet, String> {
    let conn = db.0.lock().map_err(|e| e.to_string())?;
    let id = Uuid::new_v4().to_string();
    let potential_gain = stake * odds;

    conn.execute(
        "INSERT INTO bets (id, bankroll_id, user_id, bet_type, bet_direction, stake, odds, potential_gain, result, description) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'pending', ?9)",
        (&id, &bankroll_id, &user_id, &bet_type, &bet_direction, &stake, &odds, &potential_gain, &description),
    )
    .map_err(|e| e.to_string())?;

    let bet = conn
        .query_row("SELECT * FROM bets WHERE id = ?1", [&id], |row| {
            Ok(Bet {
                id: row.get(0)?,
                bankroll_id: row.get(1)?,
                user_id: row.get(2)?,
                bet_type: row.get(3)?,
                bet_direction: row.get(4)?,
                stake: row.get(5)?,
                odds: row.get(6)?,
                closing_odds: row.get(7)?,
                potential_gain: row.get(8)?,
                result: row.get(9)?,
                profit_loss: row.get(10)?,
                bookmaker_id: row.get(11)?,
                category_id: row.get(12)?,
                competition_id: row.get(13)?,
                bet_subtype: row.get(14)?,
                tipster_id: row.get(15)?,
                is_live: row.get::<_, i32>(16)? != 0,
                is_freebet: row.get::<_, i32>(17)? != 0,
                is_cashout: row.get::<_, i32>(18)? != 0,
                win_bonus: row.get(19)?,
                commission: row.get(20)?,
                is_each_way: row.get::<_, i32>(21)? != 0,
                system_type: row.get(22)?,
                description: row.get(23)?,
                event_date: row.get(24)?,
                settled_at: row.get(25)?,
                created_at: row.get(26)?,
                updated_at: row.get(27)?,
            })
        })
        .map_err(|e| e.to_string())?;

    Ok(bet)
}
