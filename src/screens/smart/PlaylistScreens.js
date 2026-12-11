import * as React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { fonts } from '../../constants';
import { useStore } from '../../smart/store';
import { SONGS } from '../../smart/data';
import { plural, syncedAgo } from '../../smart/logic';
import PlaylistLayout, { usePlay } from '../../smart/PlaylistLayout';
import { C, Checkbox, Collage, Cover, NewTag, PrimaryButton, SongRow, Spin, SyncIcon, T, TOP_INSET } from '../../smart/ui';

const randomOf = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------------------------------------------------------------- 05 / 06 · Smart Playlist page
export function SmartPlaylist({ navigation, route }) {
  const { smart, playlists, markSeen, showToast } = useStore();
  const sp = smart[route.params.id];
  const play = usePlay();
  const [downloaded, setDownloaded] = React.useState(false);
  const [, tick] = React.useState(0);
  const focused = React.useRef(false);
  const shownFor = React.useRef('');

  // keep "Synced N min ago" fresh
  React.useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);

  // new songs are highlighted until Alex leaves the page
  useFocusEffect(
    React.useCallback(() => {
      focused.current = true;
      return () => {
        focused.current = false;
        markSeen(route.params.id);
        shownFor.current = '';
      };
    }, [markSeen, route.params.id])
  );

  const newKey = sp ? sp.newSongIds.join(',') : '';
  React.useEffect(() => {
    if (!sp || !newKey || !focused.current || shownFor.current === newKey) return;
    shownFor.current = newKey;
    const first = sp.newSongIds[0];
    const sources = [...new Set(sp.newSongIds.map((id) => playlists[sp.newFrom[id]]?.name).filter(Boolean))];
    const n = sp.newSongIds.length;
    showToast(`${plural(n, 'new song')} from ${sources.join(' & ')}`, {
      label: 'Play',
      onPress: () => play(first, playlists[sp.newFrom[first]].gradient, sp.name)
    }, 5000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newKey]);

  if (!sp) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  const gradients = sp.sourceIds.map((pid) => playlists[pid].gradient);
  const gradientOf = (songId) => playlists[sp.from[songId]]?.gradient || gradients[0];
  const status = sp.syncing ? 'Syncing…' : sp.autoSync ? syncedAgo(sp.lastSynced) : 'Auto-sync off';

  const meta = (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {sp.syncing ? (
        <Spin>
          <SyncIcon size={16} />
        </Spin>
      ) : (
        <SyncIcon size={16} color={sp.autoSync ? C.green : C.sub} />
      )}
      <Text style={[T.sub, { marginLeft: 6, color: C.text }]} numberOfLines={1}>
        <Text style={{ color: sp.autoSync ? C.green : C.sub, fontFamily: fonts.spotifyBold }}>{status}</Text>
        {` · ${plural(sp.sourceIds.length, 'source')} · ${plural(sp.songIds.length, 'song')}`}
      </Text>
    </View>
  );

  const chips = (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingTop: 10 }}>
      {sp.sourceIds.map((pid) => (
        <Pressable
          key={pid}
          onPress={() => navigation.push('PlaylistDetail', { id: pid })}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', paddingLeft: 4, paddingRight: 10, paddingVertical: 4, borderRadius: 14, backgroundColor: pressed ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)' })}
        >
          <Cover gradient={playlists[pid].gradient} size={20} radius={3} />
          <Text style={{ marginLeft: 6, fontFamily: fonts.spotifyBold, fontSize: 12, color: C.text }}>{playlists[pid].name}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );

  return (
    <PlaylistLayout
      tint={gradients[0][0]}
      cover={<Collage gradients={gradients} size={180} badge={sp.autoSync} />}
      title={sp.name}
      titleTag={<NewTag text="SMART" />}
      meta={meta}
      extra={chips}
      downloaded={downloaded}
      onDownload={() => {
        setDownloaded(!downloaded);
        if (!downloaded) showToast(`Downloading ${sp.name}. New songs download as they sync.`);
      }}
      onAddUser={() => showToast('Invite collaborators: the existing Spotify flow')}
      onMore={() => navigation.navigate('ManageSheet', { id: sp.id })}
      onShuffle={() => {
        const s = randomOf(sp.songIds);
        play(s, gradientOf(s), sp.name);
      }}
      onPlay={() => play(sp.songIds[0], gradientOf(sp.songIds[0]), sp.name)}
      songIds={sp.songIds}
      renderRow={(songId) => {
        const isNew = sp.newSongIds.includes(songId);
        return (
          <SongRow
            song={SONGS[songId]}
            gradient={gradientOf(songId)}
            highlight={isNew ? `New · from ${playlists[sp.newFrom[songId]]?.name}` : null}
            onPress={() => play(songId, gradientOf(songId), sp.name)}
            onMore={() => navigation.navigate('AddToPlaylist', { songId })}
          />
        );
      }}
    />
  );
}

// ---------------------------------------------------------------- normal playlist page (standard Spotify)
export function PlaylistDetail({ navigation, route }) {
  const { playlists, showToast } = useStore();
  const p = playlists[route.params.id];
  const play = usePlay();
  const [downloaded, setDownloaded] = React.useState(false);
  const meta =
    p.id === 'discover' ? (
      <Text style={T.sub}>Made for Alex · Your weekly mixtape of fresh music</Text>
    ) : (
      <Text style={T.sub}>
        {p.owner} · {plural(p.songIds.length, 'song')}
      </Text>
    );
  return (
    <PlaylistLayout
      tint={p.gradient[0]}
      cover={<Cover gradient={p.gradient} size={180} />}
      title={p.name}
      meta={meta}
      downloaded={downloaded}
      onDownload={() => setDownloaded(!downloaded)}
      onAddUser={() => showToast('Invite collaborators: the existing Spotify flow')}
      onMore={() => (p.system ? showToast('Playlist menu: the existing Spotify flow') : navigation.navigate('PlaylistMenu', { id: p.id }))}
      onShuffle={() => {
        const s = randomOf(p.songIds);
        play(s, p.gradient, p.name);
      }}
      onPlay={() => play(p.songIds[0], p.gradient, p.name)}
      songIds={p.songIds}
      renderRow={(songId) => (
        <SongRow song={SONGS[songId]} gradient={p.gradient} onPress={() => play(songId, p.gradient, p.name)} onMore={() => navigation.navigate('AddToPlaylist', { songId })} />
      )}
    />
  );
}

// ---------------------------------------------------------------- 12 · Add to playlist (Day 4 trigger)
export function AddToPlaylist({ navigation, route }) {
  const { playlists, order, addToPlaylist, showToast } = useStore();
  const { songId } = route.params;
  const song = SONGS[songId];
  const mine = order.filter((pid) => !playlists[pid].system);
  const [picked, setPicked] = React.useState([]);
  const already = (pid) => playlists[pid].songIds.includes(songId);

  const done = () => {
    picked.forEach((pid) => addToPlaylist(pid, songId));
    navigation.goBack();
    if (picked.length) showToast(`Added to ${picked.map((pid) => playlists[pid].name).join(', ')}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingTop: TOP_INSET, paddingHorizontal: 16, paddingBottom: 4, flexDirection: 'row', alignItems: 'center' }}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
          <Text style={T.title}>Cancel</Text>
        </Pressable>
        <Text style={[T.title, { flex: 1, textAlign: 'center', marginRight: 52 }]}>Add to playlist</Text>
      </View>
      <View style={{ margin: 16, marginBottom: 8, padding: 10, borderRadius: 8, backgroundColor: C.s1, flexDirection: 'row', alignItems: 'center' }}>
        <Cover gradient={playlists.discover.songIds.includes(songId) ? playlists.discover.gradient : playlists.gym.gradient} size={48} />
        <View style={{ marginLeft: 12, flex: 1 }}>
          <Text style={T.title}>{song.title}</Text>
          <Text style={[T.sub, { marginTop: 2 }]}>{song.artist}</Text>
        </View>
      </View>
      <View style={{ alignItems: 'center', paddingVertical: 12 }}>
        <Pressable onPress={() => showToast('New playlist: the existing Spotify flow')} style={{ paddingHorizontal: 22, paddingVertical: 10, borderRadius: 22, backgroundColor: '#FFFFFF' }}>
          <Text style={{ fontFamily: fonts.spotifyBold, fontSize: 15, color: '#121212' }}>New playlist</Text>
        </Pressable>
      </View>
      <Text style={[T.sub, { fontFamily: fonts.spotifyBold, paddingHorizontal: 16, paddingBottom: 6 }]}>Your playlists</Text>
      <ScrollView style={{ flex: 1 }}>
        {mine.map((pid) => {
          const p = playlists[pid];
          const has = already(pid);
          const on = has || picked.includes(pid);
          return (
            <Pressable
              key={pid}
              disabled={has}
              onPress={() => setPicked((s) => (s.includes(pid) ? s.filter((x) => x !== pid) : [...s, pid]))}
              style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, opacity: has ? 0.5 : 1 }}
            >
              <Cover gradient={p.gradient} size={56} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[T.title, on && !has && { color: C.green }]}>{p.name}</Text>
                <Text style={[T.sub, { marginTop: 3 }]}>{has ? 'Already added' : plural(p.songIds.length, 'song')}</Text>
              </View>
              <Checkbox on={on} />
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={{ backgroundColor: C.s1, borderTopWidth: 1, borderTopColor: '#2E2E2E', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32 }}>
        <PrimaryButton title="Done" onPress={done} />
      </View>
    </View>
  );
}
