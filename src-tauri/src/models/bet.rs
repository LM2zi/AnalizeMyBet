use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct Bet {
    pub id: String,
    pub bankroll_id: String,
    pub user_id: String,
    pub bet_type: String,
    pub bet_direction: String,
    pub stake: f64,
    pub odds: f64,
    pub closing_odds: Option<f64>,
    pub potential_gain: Option<f64>,
    pub result: Option<String>,
    pub profit_loss: Option<f64>,
    pub bookmaker_id: Option<String>,
    pub category_id: Option<String>,
    pub competition_id: Option<String>,
    pub bet_subtype: Option<String>,
    pub tipster_id: Option<String>,
    pub is_live: bool,
    pub is_freebet: bool,
    pub is_cashout: bool,
    pub win_bonus: Option<f64>,
    pub commission: Option<f64>,
    pub is_each_way: bool,
    pub system_type: Option<String>,
    pub description: Option<String>,
    pub event_date: Option<String>,
    pub settled_at: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct BetSelection {
    pub id: String,
    pub bet_id: String,
    pub description: String,
    pub odds: f64,
    pub result: Option<String>,
    pub category_id: Option<String>,
    pub competition_id: Option<String>,
    pub event_date: Option<String>,
    pub sort_order: i32,
}
