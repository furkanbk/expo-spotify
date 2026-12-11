# Spotify Smart Playlists prototype

## What this app is

A Spotify look-alike app (React Native / Expo) used as a base to prototype one new feature: **Smart Playlists**. The Spotify copy comes from [calebnance/expo-spotify](https://github.com/calebnance/expo-spotify). The Smart Playlist screens and logic were added on top for a Harbour.Space product management class.

It is an unofficial student prototype, not affiliated with Spotify. Songs and playlists are mock data and no audio plays.

## The Smart Playlist feature

**One playlist that stays in sync with your others.**

- Pick 2 or more of your playlists. They are combined into one playlist.
- Songs that appear in more than one source are only added once.
- When you add a song to a source playlist later, it shows up in the Smart Playlist on its own, marked as new.
- You can edit the sources, turn auto-sync off or on, or delete the Smart Playlist. Your source playlists are never changed.

The core moment, from the Step 2 flowchart: Alex creates *Workout Mix* on Day 1. On Day 4 they add one song to *Gym Rap* only, and it appears in Workout Mix by itself.

![Smart Playlists flow: Day 1 Workout Mix is created; Day 4 a song added to Gym Rap syncs into it](docs/smart-playlists-flow.png)

## Run it

1. Install [Node.js](https://nodejs.org) 22.13 or newer.
2. Get the code and install it:

   ```bash
   git clone https://github.com/furkanbk/expo-spotify.git
   cd expo-spotify
   npm install
   ```

3. Start it:

   ```bash
   npm run web
   ```

4. Open **http://localhost:8081**. For a phone-like view in Chrome, press F12, then Ctrl+Shift+M, and pick a phone.

Reloading the page resets everything to the start.

## Test the feature

**Day 1: create it**

1. The app opens on **Your Library**. Tap **+** (top right).
2. Tap **Smart Playlist** (marked NEW), then **Get started**.
3. Tick **Gym Rap**, **Old School Hip-Hop** and **Running 170 BPM**.
   ✅ Next stays disabled with only 1 ticked. With 3 the footer shows *162 songs, 20 duplicates will be skipped → 142 songs*.
4. Tap **Next**, rename it to **Workout Mix**, tap **Create**.
   ✅ A short "Combining 3 playlists…" screen, then Workout Mix opens: SMART tag, *Synced just now · 3 sources · 142 songs*.
5. Tap **‹** (back).
   ✅ Workout Mix is at the top of the Library, and a **Smart Playlists** filter chip appears.

**Day 4: add a song once, it syncs**

6. Open **Discover Weekly**, tap **⋮** next to **Not Like Us**, tick **Gym Rap** only, tap **Done**.
7. Go back, wait about 3 seconds, then open **Workout Mix**.
   ✅ *143 songs*. Not Like Us is on top, marked *New · from Gym Rap*, with a toast you can tap to play it.

**Week 2: manage it**

8. On Workout Mix, tap **⋯** (the third icon, after download and invite).
9. Tap **Edit sources**, tick **Pre-Game Hype**.
   ✅ The footer shows *+32 new songs · 6 duplicates skipped*. Tap **Save**: "Syncing…", then *175 songs*.
10. Tap **⋯** and switch **Auto-sync** off.
    ✅ A confirm dialog. **Cancel** goes back to the menu. **Turn off** makes the status show *Auto-sync off*.
11. Tap **⋯** → **Delete Smart Playlist** → **Delete**.
    ✅ Back in the Library, Workout Mix is gone, and Gym Rap still has its songs.

**Second way in**

12. In the Library, tap **⋮** next to **Gym Rap** (or long-press it) → **Combine into Smart Playlist**.
    ✅ Pick sources opens with Gym Rap already ticked, and the intro is skipped.
