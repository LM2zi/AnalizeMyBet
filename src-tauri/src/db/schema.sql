CREATE TABLE IF NOT EXISTS users (
    id              TEXT PRIMARY KEY,
    username        TEXT NOT NULL UNIQUE,
    email           TEXT NOT NULL UNIQUE,
    password_hash   TEXT NOT NULL,
    display_name    TEXT,
    language        TEXT NOT NULL DEFAULT 'fr',
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bankrolls (
    id              TEXT PRIMARY KEY,
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    description     TEXT,
    initial_capital REAL NOT NULL DEFAULT 0.0,
    current_balance REAL NOT NULL DEFAULT 0.0,
    currency        TEXT NOT NULL DEFAULT 'EUR',
    is_public       INTEGER NOT NULL DEFAULT 0,
    share_token     TEXT UNIQUE,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_bankrolls_user_id ON bankrolls(user_id);

CREATE TABLE IF NOT EXISTS categories (
    id              TEXT PRIMARY KEY,
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    icon            TEXT,
    UNIQUE(user_id, name)
);

CREATE TABLE IF NOT EXISTS competitions (
    id              TEXT PRIMARY KEY,
    category_id     TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    UNIQUE(category_id, name)
);

CREATE TABLE IF NOT EXISTS bookmakers (
    id              TEXT PRIMARY KEY,
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    UNIQUE(user_id, name)
);

CREATE TABLE IF NOT EXISTS bets (
    id              TEXT PRIMARY KEY,
    bankroll_id     TEXT NOT NULL REFERENCES bankrolls(id) ON DELETE CASCADE,
    user_id         TEXT NOT NULL REFERENCES users(id),
    bet_type        TEXT NOT NULL CHECK(bet_type IN ('simple', 'combined', 'system')),
    bet_direction   TEXT NOT NULL DEFAULT 'back' CHECK(bet_direction IN ('back', 'lay')),
    stake           REAL NOT NULL,
    odds            REAL NOT NULL,
    closing_odds    REAL,
    potential_gain  REAL,
    result          TEXT CHECK(result IN ('pending', 'won', 'lost', 'void', 'cashout')),
    profit_loss     REAL,
    bookmaker_id    TEXT REFERENCES bookmakers(id),
    category_id     TEXT REFERENCES categories(id),
    competition_id  TEXT REFERENCES competitions(id),
    bet_subtype     TEXT,
    tipster_id      TEXT REFERENCES users(id),
    is_live         INTEGER NOT NULL DEFAULT 0,
    is_freebet      INTEGER NOT NULL DEFAULT 0,
    is_cashout      INTEGER NOT NULL DEFAULT 0,
    win_bonus       REAL,
    commission      REAL,
    is_each_way     INTEGER NOT NULL DEFAULT 0,
    system_type     TEXT,
    description     TEXT,
    event_date      TEXT,
    settled_at      TEXT,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_bets_bankroll_id ON bets(bankroll_id);
CREATE INDEX IF NOT EXISTS idx_bets_user_id ON bets(user_id);
CREATE INDEX IF NOT EXISTS idx_bets_result ON bets(result);
CREATE INDEX IF NOT EXISTS idx_bets_category ON bets(category_id);
CREATE INDEX IF NOT EXISTS idx_bets_created ON bets(created_at);

CREATE TABLE IF NOT EXISTS bet_selections (
    id              TEXT PRIMARY KEY,
    bet_id          TEXT NOT NULL REFERENCES bets(id) ON DELETE CASCADE,
    description     TEXT NOT NULL,
    odds            REAL NOT NULL,
    result          TEXT CHECK(result IN ('pending', 'won', 'lost', 'void')),
    category_id     TEXT REFERENCES categories(id),
    competition_id  TEXT REFERENCES competitions(id),
    event_date      TEXT,
    sort_order      INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_bet_selections_bet_id ON bet_selections(bet_id);

CREATE TABLE IF NOT EXISTS tipster_follows (
    id              TEXT PRIMARY KEY,
    follower_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tipster_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notify_email    INTEGER NOT NULL DEFAULT 1,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(follower_id, tipster_id)
);

CREATE TABLE IF NOT EXISTS bilans (
    id              TEXT PRIMARY KEY,
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bilan_bankrolls (
    bilan_id        TEXT NOT NULL REFERENCES bilans(id) ON DELETE CASCADE,
    bankroll_id     TEXT NOT NULL REFERENCES bankrolls(id) ON DELETE CASCADE,
    PRIMARY KEY (bilan_id, bankroll_id)
);
