import * as React from 'react';
import { INITIAL_PLAYLISTS, LIBRARY_ORDER } from './data';
import { combine, sync } from './logic';

// How long the fake "server" takes to notice a change in a source playlist.
const SERVER_SYNC_MS = 2500;
const SYNC_SPINNER_MS = 1200;

const StoreContext = React.createContext(null);

export function SmartProvider({ children }) {
  const [state, setState] = React.useState({
    playlists: INITIAL_PLAYLISTS,
    order: LIBRARY_ORDER,
    smart: {},
    smartOrder: [],
    seenIntro: false,
    toast: null
  });
  const stateRef = React.useRef(state);
  stateRef.current = state;

  const actions = React.useMemo(() => {
    let toastTimer = null;
    let nextId = 1;

    const patchSmart = (id, fn) =>
      setState((s) => (s.smart[id] ? { ...s, smart: { ...s.smart, [id]: fn(s.smart[id], s) } } : s));

    const runSync = (id, delay) => {
      patchSmart(id, (sp) => ({ ...sp, syncing: true }));
      setTimeout(() => patchSmart(id, (sp, s) => sync(s.playlists, sp)), delay);
    };

    return {
      showToast(text, action = null, ms = 3500) {
        clearTimeout(toastTimer);
        setState((s) => ({ ...s, toast: { text, action, key: Date.now() } }));
        toastTimer = setTimeout(() => setState((s) => ({ ...s, toast: null })), ms);
      },
      hideToast() {
        clearTimeout(toastTimer);
        setState((s) => ({ ...s, toast: null }));
      },
      setSeenIntro() {
        setState((s) => ({ ...s, seenIntro: true }));
      },
      createSmart({ name, sourceIds, skipDuplicates, autoSync }) {
        const id = `smart${nextId++}`;
        setState((s) => {
          const c = combine(s.playlists, sourceIds, skipDuplicates);
          const smart = {
            id,
            name,
            sourceIds,
            skipDuplicates,
            autoSync,
            songIds: c.songIds,
            from: c.from,
            duplicates: c.duplicates,
            newSongIds: [],
            newFrom: {},
            lastSynced: Date.now(),
            syncing: false
          };
          return { ...s, smart: { ...s.smart, [id]: smart }, smartOrder: [id, ...s.smartOrder] };
        });
        return id;
      },
      updateSources(id, sourceIds) {
        patchSmart(id, (sp) => ({ ...sp, sourceIds }));
        runSync(id, SYNC_SPINNER_MS);
      },
      setAutoSync(id, on) {
        patchSmart(id, (sp) => ({ ...sp, autoSync: on }));
        // turning it back on catches up straight away
        if (on) runSync(id, SYNC_SPINNER_MS);
      },
      deleteSmart(id) {
        setState((s) => {
          const smart = { ...s.smart };
          delete smart[id];
          return { ...s, smart, smartOrder: s.smartOrder.filter((x) => x !== id) };
        });
      },
      markSeen(id) {
        patchSmart(id, (sp) => (sp.newSongIds.length ? { ...sp, newSongIds: [], newFrom: {} } : sp));
      },
      // Adding a song to a normal playlist. Smart Playlists that use it as a source
      // pick the song up a moment later, like a server-side sync would.
      addToPlaylist(pid, songId) {
        setState((s) => {
          const p = s.playlists[pid];
          if (p.songIds.includes(songId)) return s;
          return { ...s, playlists: { ...s.playlists, [pid]: { ...p, songIds: [songId, ...p.songIds] } } };
        });
        Object.values(stateRef.current.smart)
          .filter((sp) => sp.autoSync && sp.sourceIds.includes(pid))
          .forEach((sp) => setTimeout(() => patchSmart(sp.id, (x, s) => (x.autoSync ? sync(s.playlists, x) : x)), SERVER_SYNC_MS));
      }
    };
  }, []);

  const value = React.useMemo(() => ({ ...state, ...actions }), [state, actions]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return React.useContext(StoreContext);
}
