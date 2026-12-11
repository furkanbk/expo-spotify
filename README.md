# Spotify Smart Playlists: a clickable prototype

A product prototype of **Smart Playlists**, a feature idea for Spotify:

> **One playlist that stays in sync with your others.**
> Pick two or more of your playlists. They are combined into one, duplicates are skipped, and songs you add to a source later show up in the mix on their own.

It is built on top of [calebnance/expo-spotify](https://github.com/calebnance/expo-spotify), an open-source Spotify UI clone in React Native / Expo, so the feature can be tried inside a familiar Spotify-style app instead of on static frames. It was made for the Technical Product Management module at Harbour.Space.

This is a prototype, not a Spotify product. Songs, playlists and syncing are mocked (see [What is real and what is mocked](#what-is-real-and-what-is-mocked)).

## Table of Contents

- [The user story](#the-user-story)
- [Run it](#run-it)
- [Try the flow](#try-the-flow)
- [What is real and what is mocked](#what-is-real-and-what-is-mocked)
- [Where the code is](#where-the-code-is)
- [Changes from the original app](#changes-from-the-original-app)
- [Credits](#credits)

## The user story

**Alex, 24, a heavy curator** with 50+ playlists that overlap. For the gym, Alex wants Gym Rap, Old School Hip-Hop and Running 170 BPM together, without the same song playing twice and without copying songs around by hand.

| When | What Alex does | What the app does |
|---|---|---|
| **Day 1 · Create** | Taps **+** → **Smart Playlist**, picks 3 playlists, names it *Workout Mix* | Combines 162 songs, skips 20 duplicates → **142 songs**, and links the sources |
| **Day 1 · Enjoy** | Shuffles it, downloads it | It plays like any playlist, with a SMART tag, sync status and source chips |
| **Day 4 · Sync** | Adds *Not Like Us* to **Gym Rap only** | The song appears in Workout Mix automatically (**143 songs**), marked *New · from Gym Rap* |
| **Week 2 · Manage** | Adds Pre-Game Hype as a fourth source | +32 new songs, 6 more duplicates skipped → **174 songs** |

There is also a second way in: the **⋯** menu of any playlist has **Combine into Smart Playlist**, which starts with that playlist already ticked.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer (React Native 0.88 requires it).

```bash
git clone https://github.com/furkanbk/expo-spotify.git
cd expo-spotify
npm install
npm run web
```

Open **http://localhost:8081**. On a desktop browser the app is shown in a phone-width column. For the closest phone feel, open the browser's device toolbar (Chrome: F12, then Ctrl+Shift+M) and pick a phone.

Everything is kept in memory, so **reloading the page starts again from Day 1**.

## Try the flow

**Day 1: create it**
1. The app opens on **Your Library**. Tap **+** (top right), then **Smart Playlist**.
2. Read the one-time intro and tap **Get started**.
3. Tick **Gym Rap**, **Old School Hip-Hop** and **Running 170 BPM**. Next stays disabled until 2 are ticked. The footer counts songs and duplicates as you go.
4. Name it **Workout Mix** and tap **Create**. After the short "Combining…" screen, the playlist opens on its own.
5. Go back: Workout Mix is in the Library, with a **Smart Playlists** filter chip.

**Day 4: the sync moment**

6. Open **Discover Weekly**, tap **⋮** on **Not Like Us**, tick **Gym Rap**, tap **Done**.
7. Wait about 3 seconds (the simulated server sync), then open **Workout Mix**. The song is on top, highlighted, with a toast that lets you play it.

**Week 2: manage it**

8. On Workout Mix, tap **⋯** (the third icon, after download and invite).
9. **Edit sources**: add **Pre-Game Hype** and save. Workout Mix syncs to 174 songs.
10. **Auto-sync** switch: turning it off asks for confirmation. When it's off, the playlist keeps its songs but stops picking up new ones. Turning it back on catches up straight away.
11. **Delete Smart Playlist**: asks for confirmation, then goes back to the Library. The source playlists are untouched.

**Second way in:** in the Library, tap **⋮** on Gym Rap (or long-press it) → **Combine into Smart Playlist**.

## What is real and what is mocked

| Works | Mocked |
|---|---|
| The whole create / sync / edit / auto-sync / delete flow, with live song and duplicate counts | The music library: 8 playlists and 184 well-known songs, laid out so the story numbers add up |
| Duplicate skipping, new-song detection and the "from which source" label | The server sync: a 2.5-second timer after you add a song to a source |
| Navigation between all screens, sheets and dialogs | **No audio.** Play opens the player screen, but nothing plays |
| | Covers are colour gradients, not album art |
| | Nothing is saved: a page reload resets everything |
| | Buttons outside the feature (Blend, Share, New playlist…) only show a short "existing Spotify flow" message |

## Where the code is

```
src/smart/                      the feature's logic and building blocks
  data.js                       mock songs and playlists
  logic.js                      combine, dedupe, sync (plain functions, no React)
  store.js                      app state: create, edit sources, auto-sync, delete, add song
  ui.js                         covers, collage, sync icon, toggles, sheets, toast
  PlaylistLayout.js             the shared playlist page layout
src/screens/smart/
  CreateFlow.js                 Intro, Pick sources / Edit sources, Name & cover, Building
  PlaylistScreens.js            Smart Playlist page, normal playlist page, Add to playlist
  Sheets.js                     Create sheet, playlist menu, Manage menu, confirm dialogs
src/screens/Library.js          Your Library with the Smart Playlist entry points
src/navigation/                 where the new screens are registered
```

## Changes from the original app

Besides the feature itself, this fork:

- upgrades to **Expo SDK 58**, React 19, React Native 0.88 and React Navigation 7, and uses npm instead of yarn;
- replaces `defaultProps` with default parameter values (React 19 ignores `defaultProps` on function components, which made the tab bar icons huge);
- swaps the bundled Spotify fonts for **Figtree** (open source, from Google Fonts);
- shows the app in a phone-width column on web, uses Spotify green as the accent colour, and opens on Your Library.

The linting setup of the original README was not carried over.

## Credits

- Base app: [expo-spotify](https://github.com/calebnance/expo-spotify) by [Caleb Nance](https://github.com/calebnance).
- Font: [Figtree](https://fonts.google.com/specimen/Figtree) via `@expo-google-fonts/figtree`.
- Spotify is a trademark of Spotify AB. This is an unofficial student prototype, not affiliated with or endorsed by Spotify.
