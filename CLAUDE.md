# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Analyze-MyBet is a local desktop application for sports betting tracking and bankroll management. It is NOT a bookmaker — no real money deposits or withdrawals. All amounts are fictitious, used solely for analysis. The app is free, with no subscription model.

**Target users:** Sports bettors, amateur and professional tipsters, bankroll coaches.

## Tech Stack

- **Frontend:** React 19 + TypeScript, Vite 8, Tailwind CSS v4, Shadcn/ui
- **Desktop:** Tauri v2 (Rust backend)
- **Database:** SQLite via rusqlite (bundled), stored in Tauri's app data directory
- **State management:** Zustand
- **Routing:** react-router with `createHashRouter` (required by Tauri — do NOT use `createBrowserRouter`)
- **i18n:** react-i18next — French (default), English, German, Spanish, Italian
- **Icons:** lucide-react

## Build & Dev Commands

```bash
npm install              # Install frontend dependencies
npm run dev              # Start Vite dev server only (no Tauri)
npm run tauri:dev        # Start full Tauri app in development mode
npm run tauri:build      # Build production Tauri app
npm run build            # Build frontend only (tsc + vite build)
npm run lint             # ESLint
npx tsc -b --noEmit     # Type-check without emitting
```

First Rust build will take ~5 minutes (compiling SQLite from source via rusqlite bundled feature).

## Architecture

### Frontend (`src/`)
- **Feature-based structure:** `src/features/{module}/pages/` and `src/features/{module}/components/`
- **Modules:** auth, bankroll, bets, analyzer, optimybet, montante, bilans, notifications, settings
- **Layout:** `src/components/layout/` — AppLayout with Shadcn Sidebar + Header with language selector
- **Stores:** `src/store/` — Zustand stores per domain (useAuthStore, useBankrollStore, useBetStore)
- **Types:** `src/types/` — TypeScript interfaces matching Rust models
- **i18n:** `src/i18n/locales/{fr,en,de,es,it}/translation.json`
- **Path alias:** `@/` maps to `src/`

### Backend (`src-tauri/src/`)
- **Tauri commands pattern:** Functions in `commands/` decorated with `#[tauri::command]`, registered in `lib.rs` via `generate_handler!`
- **Database:** `db/connection.rs` manages `Mutex<Connection>` in Tauri state. `db/schema.sql` defines all tables. `db/migrations.rs` runs schema on startup.
- **Models:** `models/` — Rust structs with Serde derive, matching frontend TypeScript types
- **Frontend calls backend via:** `invoke<T>("command_name", { params })` from `@tauri-apps/api/core`

### Database Schema (SQLite)
Core tables: users, bankrolls, bets, bet_selections, categories, competitions, bookmakers, tipster_follows, bilans, bilan_bankrolls. All IDs are UUID v4 strings. Booleans stored as INTEGER (0/1). Dates as ISO 8601 TEXT.

## Core Domain Concepts

- **Bankroll:** Central entity. Represents a user's fictitious capital. Users can own multiple bankrolls, share them publicly, and group them into "Bilans" (consolidated reports).
- **Bet types:** Simple, combined (parlay), system (partial combos like 2/3, 3/4), Back (traditional), Lay (exchange betting, e.g. Betfair).
- **Bet metadata:** Tipster association, categories (sport), competitions, bet sub-types (1X2, Over/Under, Handicap), Closing Odds (market closing price for value assessment).
- **Special options per bet:** Live, Free Bet, Cashout, Win Bonus, Commission (exchanges), Each-Way.
- **Closing Odds:** Key advanced indicator — comparing taken odds vs. market closing odds measures long-term betting skill (value detection).

## Key Modules

1. **Auth** — Registration/login at `/#/auth/login` and `/#/auth/signup`
2. **Bankroll Management** — Multi-bankroll, public sharing via link, CSV/Excel export
3. **Bet Tracking** — Full CRUD with rich metadata and special options, filterable history
4. **Analyzer** — Analytics dashboard: ROI, win rate, bankroll evolution, net P&L
5. **OptiMybet** — Betting strategy simulator (martingale, anti-martingale, flat betting)
6. **Montante** — Progressive betting by tiers toward a gain target
7. **Bilans** — Consolidated multi-bankroll reports
8. **Notifications** — Email alerts when followed tipsters place new bets

## Requirements Source

The full functional specification is in `Analyze-MyBet-fonctionnalites_modifie.docx` at the project root.
