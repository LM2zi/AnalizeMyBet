mod commands;
mod db;
mod models;

use db::connection::{init_db, DbState};
use std::sync::Mutex;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            let conn = init_db(app.handle())
                .expect("failed to initialize database");
            db::migrations::run_migrations(&conn)
                .expect("failed to run database migrations");
            app.manage(DbState(Mutex::new(conn)));

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::auth::login,
            commands::auth::register,
            commands::bankroll::list_bankrolls,
            commands::bankroll::create_bankroll,
            commands::bets::list_bets,
            commands::bets::create_bet,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
