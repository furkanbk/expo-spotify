import * as React from 'react';
import { FlatList, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { images } from '../constants';
import { useStore } from '../smart/store';
import { plural } from '../smart/logic';
import { C, Chip, Collage, Cover, IconButton, SyncIcon, T, TOP_INSET } from '../smart/ui';

const CHIPS = ['Playlists', 'Artists', 'Albums', 'Podcasts'];

function Library({ navigation }) {
  const { playlists, order, smart, smartOrder } = useStore();
  const [smartOnly, setSmartOnly] = React.useState(false);
  const hasSmart = smartOrder.length > 0;

  React.useEffect(() => {
    if (!hasSmart) setSmartOnly(false);
  }, [hasSmart]);

  const rows = [
    ...smartOrder.map((id) => ({ type: 'smart', id })),
    ...(smartOnly ? [] : order.map((id) => ({ type: 'playlist', id })))
  ];

  const renderRow = ({ item }) => {
    if (item.type === 'smart') {
      const sp = smart[item.id];
      return (
        <Pressable
          onPress={() => navigation.navigate('SmartPlaylist', { id: sp.id })}
          onLongPress={() => navigation.navigate('ManageSheet', { id: sp.id })}
          style={rowStyle}
        >
          <Collage gradients={sp.sourceIds.map((pid) => playlists[pid].gradient)} size={64} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={T.title} numberOfLines={1}>
              {sp.name}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
              {sp.autoSync ? <SyncIcon size={14} strokeWidth={2.6} /> : null}
              <Text style={[T.sub, { marginLeft: sp.autoSync ? 5 : 0 }]} numberOfLines={1}>
                Smart Playlist · {plural(sp.sourceIds.length, 'source')}
              </Text>
            </View>
          </View>
          <IconButton name="more-vertical" size={20} color={C.sub} onPress={() => navigation.navigate('ManageSheet', { id: sp.id })} label={`More options for ${sp.name}`} />
        </Pressable>
      );
    }
    const p = playlists[item.id];
    const sub = p.id === 'discover' ? 'Playlist · Made for Alex' : p.id === 'liked' ? `Playlist · ${plural(p.songIds.length, 'song')}` : `Playlist · ${p.owner} · ${plural(p.songIds.length, 'song')}`;
    return (
      <Pressable
        onPress={() => navigation.navigate('PlaylistDetail', { id: p.id })}
        onLongPress={() => !p.system && navigation.navigate('PlaylistMenu', { id: p.id })}
        style={rowStyle}
      >
        <Cover gradient={p.gradient} size={64} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={T.title} numberOfLines={1}>
            {p.name}
          </Text>
          <Text style={[T.sub, { marginTop: 4 }]} numberOfLines={1}>
            {sub}
          </Text>
        </View>
        {!p.system && <IconButton name="more-vertical" size={20} color={C.sub} onPress={() => navigation.navigate('PlaylistMenu', { id: p.id })} label={`More options for ${p.name}`} />}
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingTop: TOP_INSET, paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', alignItems: 'center' }}>
        <Image source={images.user} style={{ width: 32, height: 32, borderRadius: 16 }} />
        <Text style={[T.h2, { flex: 1, marginLeft: 12, fontSize: 24 }]}>Your Library</Text>
        <IconButton name="search" onPress={() => null} label="Search Your Library" />
        <IconButton name="plus" size={28} onPress={() => navigation.navigate('CreateSheet')} style={{ marginLeft: 20 }} label="Create" />
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 14, gap: 8 }}>
          {hasSmart && <Chip text="Smart Playlists" smart active={smartOnly} onPress={() => setSmartOnly(!smartOnly)} />}
          {CHIPS.map((c) => (
            <Chip key={c} text={c} />
          ))}
        </ScrollView>
      </View>
      <FlatList data={rows} keyExtractor={(r) => r.id} renderItem={renderRow} contentContainerStyle={{ paddingBottom: 160 }} />
    </View>
  );
}

const rowStyle = ({ pressed }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  paddingHorizontal: 16,
  paddingVertical: 7,
  backgroundColor: pressed ? '#1A1A1A' : 'transparent'
});

export default Library;
