// Pure functions for combining playlists. No React here, so they are easy to test.

// Combine the sources in order. Returns the song list, where each song came from,
// the raw total and how many duplicates were skipped.
export function combine(playlists, sourceIds, skipDuplicates = true) {
  const seen = new Set();
  const songIds = [];
  const from = {};
  let total = 0;

  sourceIds.forEach((pid) => {
    const p = playlists[pid];
    if (!p) return;
    p.songIds.forEach((sid) => {
      total += 1;
      if (skipDuplicates && seen.has(sid)) return;
      seen.add(sid);
      songIds.push(sid);
      if (!from[sid]) from[sid] = pid;
    });
  });

  return { songIds, from, total, duplicates: total - songIds.length };
}

// What saving a new source list would change for an existing Smart Playlist.
export function previewChange(playlists, smart, nextSourceIds) {
  const next = combine(playlists, nextSourceIds, smart.skipDuplicates);
  const before = new Set(smart.songIds);
  const after = new Set(next.songIds);
  const added = next.songIds.filter((id) => !before.has(id)).length;
  const removed = smart.songIds.filter((id) => !after.has(id)).length;
  return { ...next, added, removed };
}

// Bring a Smart Playlist up to date with its sources. New songs go on top and are
// remembered as "new", with the playlist they came from.
export function sync(playlists, smart) {
  const fresh = combine(playlists, smart.sourceIds, smart.skipDuplicates);
  const before = new Set(smart.songIds);
  const freshSet = new Set(fresh.songIds);
  const added = fresh.songIds.filter((id) => !before.has(id));
  const kept = smart.songIds.filter((id) => freshSet.has(id));

  const newFrom = { ...smart.newFrom };
  added.forEach((id) => {
    newFrom[id] = fresh.from[id];
  });

  return {
    ...smart,
    songIds: [...added, ...kept],
    from: { ...smart.from, ...fresh.from },
    newSongIds: [...added, ...smart.newSongIds.filter((id) => freshSet.has(id))],
    newFrom,
    duplicates: fresh.duplicates,
    lastSynced: Date.now(),
    syncing: false
  };
}

// "Synced just now", "Synced 3 min ago", ...
export function syncedAgo(ts, now = Date.now()) {
  const min = Math.floor((now - ts) / 60000);
  if (min < 1) return 'Synced just now';
  if (min < 60) return `Synced ${min} min ago`;
  const h = Math.floor(min / 60);
  return `Synced ${h} h ago`;
}

export const plural = (n, word) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;
