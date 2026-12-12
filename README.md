# Gridline

An all-in-one high school football app for iPhone: Clips (a video feed with comments), scores for the schools you follow, school and athlete search, recruiting, real 2026 state and national rankings, school compare, NIL, quizzes and custom color schemes.

Built with [Expo](https://expo.dev) (SDK 58) and Expo Router.

## Run it on your iPhone

1. Install **Node.js** (LTS) from https://nodejs.org on your computer.
2. Install **Expo Go** from the App Store on your iPhone.
3. In a terminal:

   ```bash
   git clone https://github.com/wyatthoward9289-ui/gridline.git
   cd gridline
   npm install
   npx expo start
   ```

4. Scan the QR code with your iPhone camera. Gridline opens in Expo Go.

Your phone and computer need to be on the same Wi-Fi. If they aren't, run `npx expo start --tunnel`.

## What's in it

| Folder | What it holds |
| --- | --- |
| `src/app/(tabs)` | The five tabs: Clips, Scores, Search, Recruiting, Play |
| `src/app` | Welcome screens, school, player, game, news, comments, quiz, settings, rankings and compare screens |
| `src/components` | Shared pieces: animated school shields, the logo, buttons, rows |
| `src/data` | School facts, sample players, clips, games and quiz questions |
| `src/lib` | App state (saved on the phone), colors, Gridline Safety filter |

## About the data

- **Real:** school names, title history, notable alumni and Madden NFL 27 ratings, from public sources (Wikipedia, local news, EA's ratings pages).
- **Sample:** current high school players (they're minors), scores, posts, NIL deals and ranking order.
- School shields are generated badges in school colors, not official logos.
- Ranked schools (238, public and private) come from the High School On SI 2026 Top 25 lists for TX, FL, CA, GA, AL, LA, OK, AZ, OH plus the national Power 25 (`src/data/schools-ranked.ts`). Colors marked as placeholders until schools confirm them.

## Checks

```bash
npx tsc --noEmit   # type check
npx expo lint      # lint
```
