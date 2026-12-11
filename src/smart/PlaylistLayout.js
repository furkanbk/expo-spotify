import * as React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { C, Gradient, IconButton, T, TOP_INSET } from './ui';
import { SONGS } from './data';
import Context from '../context';

// Opens the existing player with one of our mock songs.
export function usePlay() {
  const navigation = useNavigation();
  const { updateState } = React.useContext(Context);
  return React.useCallback(
    (songId, gradient, album) => {
      const s = SONGS[songId];
      if (!s) return;
      updateState('currentSongData', { title: s.title, artist: s.artist, album, length: s.length, gradient });
      navigation.navigate('ModalMusicPlayer');
    },
    [navigation, updateState]
  );
}

// The playlist page used by normal playlists and Smart Playlists.
export default function PlaylistLayout({
  tint,
  cover,
  title,
  titleTag = null,
  meta,
  extra = null,
  downloaded,
  onDownload,
  onAddUser,
  onMore,
  onShuffle,
  onPlay,
  songIds,
  renderRow,
  footer = null
}) {
  const navigation = useNavigation();

  const header = (
    <View>
      <Gradient colors={[tint, '#121212']} vertical width="100%" height={420} style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
      <View style={{ paddingTop: TOP_INSET, paddingHorizontal: 16 }}>
        <IconButton name="chevron-left" size={28} onPress={() => navigation.goBack()} label="Back" />
      </View>
      <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 20 }}>{cover}</View>
      <View style={{ paddingHorizontal: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={T.h1} numberOfLines={1}>
            {title}
          </Text>
          {titleTag && <View style={{ marginLeft: 10 }}>{titleTag}</View>}
        </View>
        <View style={{ marginTop: 8 }}>{meta}</View>
        {extra}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10 }}>
        <IconButton name={downloaded ? 'check-circle' : 'arrow-down-circle'} color={downloaded ? C.green : C.sub} onPress={onDownload} label="Download" />
        <IconButton name="user-plus" color={C.sub} onPress={onAddUser} style={{ marginLeft: 22 }} label="Invite collaborators" />
        <IconButton name="more-horizontal" color={C.sub} onPress={onMore} style={{ marginLeft: 22 }} label="More options" />
        <View style={{ flex: 1 }} />
        <IconButton name="shuffle" color={C.green} size={26} onPress={onShuffle} label="Shuffle" />
        <Pressable
          onPress={onPlay}
          accessibilityLabel="Play"
          style={({ pressed }) => ({
            marginLeft: 20,
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: C.green,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ scale: pressed ? 0.95 : 1 }]
          })}
        >
          <FontAwesome name="play" size={20} color="#121212" style={{ marginLeft: 3 }} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <FlatList
        data={songIds}
        keyExtractor={(id, i) => `${id}-${i}`}
        ListHeaderComponent={header}
        ListFooterComponent={<View style={{ height: 160 }}>{footer}</View>}
        renderItem={({ item }) => renderRow(item)}
        initialNumToRender={14}
      />
    </View>
  );
}
