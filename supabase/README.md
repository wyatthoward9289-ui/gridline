# Gridline online database (Supabase)

Project ref `wurxquywrirlrilycmwa` (name "gridline", us-east-2).

- `migrations/` — tables, safety rules (row level security) and functions, run in order.
- `seed.sql` — schools, rankings and playoff games, generated from the app's bundled data by
  `npx tsx scripts/make-seed.ts`. Safe to run again: it refreshes data but keeps any score a coach verified.

Apply SQL with the Supabase dashboard's SQL editor, or with the Management API
(`POST /v1/projects/{ref}/database/query`) using a personal access token. Never commit tokens or the secret key;
the app only uses the publishable key in `src/lib/supabase-config.ts`.

## What's in it
| Table | Who can read | Who can write |
| --- | --- | --- |
| schools, rank_sources, rankings, playoff_games | everyone | database only (coaches change scores through score_reports) |
| profiles | yourself (admin sees all) | yourself: name, role, home team only |
| game_chat | everyone | signed-in adults; delete your own (admin any) |
| coach_requests | yourself (admin sees all) | signed-in people ask; admin approves with `review_coach` |
| score_reports | everyone | verified coaches of either school in the game, or admin |
| team_alerts | everyone | verified coaches for their own school, or admin |

Sign-up requires `adult_confirmed` (18+). Email confirmation is off because Supabase's built-in email
only delivers to the project team; turn it back on after adding a custom email (SMTP) provider.
The app owner becomes admin by entering a one-time admin code in Coach tools.
