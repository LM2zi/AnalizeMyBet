use rusqlite::Connection;

const SCHEMA: &str = include_str!("schema.sql");

pub fn run_migrations(conn: &Connection) -> Result<(), Box<dyn std::error::Error>> {
    conn.execute_batch(SCHEMA)?;
    Ok(())
}
