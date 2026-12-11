import * as React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { fonts } from '../../constants';
import { useStore } from '../../smart/store';
import { plural, syncedAgo } from '../../smart/logic';
import { C, Collage, Cover, MenuItem, NewTag, Sheet, SheetHeader, SyncIcon, T, Toggle } from '../../smart/ui';

function CreateOption({ icon, iconNode, title, sub, onPress, highlight = false }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        borderRadius: 10,
        backgroundColor: highlight || pressed ? '#333333' : 'transparent',
        borderWidth: highlight ? 1.5 : 0,
        borderColor: C.green
      })}
    >
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: highlight ? C.green : C.s4, alignItems: 'center', justifyContent: 'center' }}>
        {iconNode || <Feather name={icon} size={22} color={C.text} />}
      </View>
      <View style={{ flex: 1, marginLeft: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={T.title}>{title}</Text>
          {highlight && (
            <View style={{ marginLeft: 8 }}>
              <NewTag />
            </View>
          )}
        </View>
        <Text style={[T.small, { marginTop: 3 }]}>{sub}</Text>
      </View>
    </Pressable>
  );
}

// 01 · Create sheet
export function CreateSheet({ navigation }) {
  const { seenIntro, showToast } = useStore();
  const existing = (name) => () => {
    navigation.goBack();
    showToast(`${name}: the existing Spotify flow (not part of this prototype)`);
  };
  return (
    <Sheet>
      <Text style={[T.title, { textAlign: 'center', paddingTop: 10, paddingBottom: 10 }]}>Create</Text>
      <View style={{ gap: 6 }}>
        <CreateOption icon="music" title="Playlist" sub="Build a playlist with songs or episodes" onPress={existing('Playlist')} />
        <CreateOption
          highlight
          iconNode={<SyncIcon size={22} color="#121212" strokeWidth={2.2} />}
          title="Smart Playlist"
          sub="Combine playlists that stay in sync"
          onPress={() => navigation.replace(seenIntro ? 'SmartPick' : 'SmartIntro', { mode: 'create' })}
        />
        <CreateOption icon="disc" title="Blend" sub="Combine your friends' tastes into a playlist" onPress={existing('Blend')} />
        <CreateOption icon="folder" title="Folder" sub="Organize your playlists" onPress={existing('Folder')} />
      </View>
    </Sheet>
  );
}

// A1 · a normal playlist's ⋯ menu (second way in)
export function PlaylistMenu({ navigation, route }) {
  const { playlists, showToast } = useStore();
  const p = playlists[route.params.id];
  const std = (text) => () => {
    navigation.goBack();
    showToast(text);
  };
  return (
    <Sheet>
      <SheetHeader cover={<Cover gradient={p.gradient} size={48} />} title={p.name} subtitle={`Playlist · ${p.owner} · ${plural(p.songIds.length, 'song')}`} />
      <View style={{ paddingTop: 6 }}>
        <MenuItem icon="plus-circle" text="Add songs" onPress={std('Add songs: the existing Spotify flow')} />
        <MenuItem
          highlight
          iconNode={<SyncIcon size={22} strokeWidth={2.2} />}
          text="Combine into Smart Playlist"
          tag={<NewTag />}
          desc={`Starts with ${p.name} selected`}
          onPress={() => navigation.replace('SmartPick', { mode: 'create', preselected: [p.id] })}
        />
        <MenuItem icon="arrow-down-circle" text="Download" onPress={std(`Downloading ${p.name}…`)} />
        <MenuItem icon="share" text="Share" onPress={std('Link copied')} />
        <MenuItem icon="edit-2" text="Edit playlist" onPress={std('Edit playlist: the existing Spotify flow')} />
      </View>
    </Sheet>
  );
}

// 07 · Manage menu of a Smart Playlist
export function ManageSheet({ navigation, route }) {
  const { smart, playlists, setAutoSync, showToast } = useStore();
  const sp = smart[route.params.id];
  if (!sp) return null;
  const status = sp.syncing ? 'Syncing…' : sp.autoSync ? syncedAgo(sp.lastSynced) : 'Auto-sync off';

  const onToggle = (next) => {
    if (next) {
      setAutoSync(sp.id, true);
      navigation.goBack();
      showToast('Auto-sync is on. Catching up with your sources…');
    } else {
      navigation.replace('ConfirmDialog', { kind: 'autosync', id: sp.id });
    }
  };

  return (
    <Sheet>
      <SheetHeader
        cover={<Collage gradients={sp.sourceIds.map((pid) => playlists[pid].gradient)} size={48} />}
        title={sp.name}
        subtitle={`Smart Playlist · ${status}`}
      />
      <View style={{ paddingTop: 6 }}>
        <MenuItem
          iconNode={<Feather name="list" size={22} color={C.green} />}
          text="Edit sources"
          desc={plural(sp.sourceIds.length, 'playlist')}
          onPress={() => navigation.replace('SmartPick', { mode: 'edit', id: sp.id })}
        />
        <MenuItem
          iconNode={<SyncIcon size={22} color={C.text} strokeWidth={2} />}
          text="Auto-sync"
          desc={sp.autoSync ? 'On · new songs from sources are added' : 'Off · this playlist stays as it is'}
          onPress={() => onToggle(!sp.autoSync)}
          right={<Toggle value={sp.autoSync} onChange={onToggle} label="Auto-sync" />}
        />
        <MenuItem
          icon="arrow-down-circle"
          text="Download"
          onPress={() => {
            navigation.goBack();
            showToast(`Downloading ${sp.name}…`);
          }}
        />
        <MenuItem
          icon="share"
          text="Share"
          onPress={() => {
            navigation.goBack();
            showToast('Link copied');
          }}
        />
        <MenuItem icon="trash-2" text="Delete Smart Playlist" onPress={() => navigation.replace('ConfirmDialog', { kind: 'delete', id: sp.id })} />
      </View>
    </Sheet>
  );
}

// 10 · Turn off auto-sync? and 11 · Delete?
export function ConfirmDialog({ navigation, route }) {
  const { smart, playlists, setAutoSync, deleteSmart, showToast } = useStore();
  const { kind, id } = route.params;
  const sp = smart[id];
  if (!sp) return null;

  const names = sp.sourceIds.map((pid) => playlists[pid].name);
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
  const copy =
    kind === 'delete'
      ? {
          title: `Delete ${sp.name}?`,
          body: `This removes the Smart Playlist from your library. Your ${plural(names.length, 'source playlist')} are not affected.`,
          confirm: 'Delete'
        }
      : {
          title: 'Turn off auto-sync?',
          body: `${sp.name} keeps its ${plural(sp.songIds.length, 'song')}. New songs from ${list} won't be added until you turn auto-sync back on.`,
          confirm: 'Turn off'
        };

  const cancel = () => navigation.replace('ManageSheet', { id });
  const confirm = () => {
    if (kind === 'delete') {
      navigation.goBack();
      navigation.navigate('TabNavigation', { screen: 'StackLibrary', params: { screen: 'Library' } });
      setTimeout(() => deleteSmart(id), 50);
      showToast(`${sp.name} deleted. Your source playlists are untouched.`);
    } else {
      setAutoSync(id, false);
      navigation.goBack();
      showToast('Auto-sync is off');
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 32 }}>
      <Pressable onPress={cancel} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.62)' }]} accessibilityLabel="Cancel" />
      <View style={{ backgroundColor: C.s2, borderRadius: 14, paddingHorizontal: 22, paddingTop: 24, paddingBottom: 14 }}>
        <Text style={[T.h2, { fontSize: 20, textAlign: 'center' }]}>{copy.title}</Text>
        <Text style={[T.sub, { textAlign: 'center', lineHeight: 20, marginTop: 10 }]}>{copy.body}</Text>
        <Pressable
          onPress={confirm}
          style={({ pressed }) => ({ marginTop: 20, height: 46, borderRadius: 23, backgroundColor: pressed ? '#E6E6E6' : '#FFFFFF', alignItems: 'center', justifyContent: 'center' })}
        >
          <Text style={{ fontFamily: fonts.spotifyBold, fontSize: 15, color: '#121212' }}>{copy.confirm}</Text>
        </Pressable>
        <Pressable onPress={cancel} style={{ height: 46, alignItems: 'center', justifyContent: 'center', marginTop: 4 }}>
          <Text style={{ fontFamily: fonts.spotifyBold, fontSize: 15, color: C.text }}>Cancel</Text>
        </Pressable>
      </View>
    </View>
  );
}
