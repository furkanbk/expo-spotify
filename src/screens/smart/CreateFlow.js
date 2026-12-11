import * as React from 'react';
import { Animated, FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { StackActions } from '@react-navigation/native';
import { fonts } from '../../constants';
import { useStore } from '../../smart/store';
import { PICKABLE } from '../../smart/data';
import { combine, plural, previewChange } from '../../smart/logic';
import { C, Checkbox, Collage, Cover, IconButton, PrimaryButton, Spin, T, Toggle, TOP_INSET } from '../../smart/ui';

const Screen = ({ children }) => <View style={{ flex: 1, backgroundColor: C.bg }}>{children}</View>;

function TopBar({ icon = 'chevron-left', onPress, right = null, label = 'Back' }) {
  return (
    <View style={{ paddingTop: TOP_INSET, paddingHorizontal: 16, paddingBottom: 4, flexDirection: 'row', alignItems: 'center' }}>
      <IconButton name={icon} size={28} onPress={onPress} label={label} />
      <View style={{ flex: 1 }} />
      {right && <Text style={T.sub}>{right}</Text>}
    </View>
  );
}

function Footer({ children }) {
  return <View style={{ backgroundColor: C.s1, borderTopWidth: 1, borderTopColor: '#2E2E2E', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32 }}>{children}</View>;
}

// ---------------------------------------------------------------- 02 · Intro
export function SmartIntro({ navigation }) {
  const { playlists, setSeenIntro } = useStore();
  const g = playlists;
  return (
    <Screen>
      <TopBar icon="x" onPress={() => navigation.goBack()} label="Close" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingTop: 40, paddingBottom: 36, gap: 18 }}>
          <View style={{ gap: 10 }}>
            <Cover gradient={g.gym.gradient} size={56} radius={4} />
            <Cover gradient={g.old.gradient} size={56} radius={4} />
            <Cover gradient={g.run.gradient} size={56} radius={4} />
          </View>
          <Feather name="arrow-right" size={36} color={C.green} />
          <Collage gradients={[g.gym.gradient, g.old.gradient, g.run.gradient, g.pre.gradient]} size={148} badge />
        </View>
        <View style={{ paddingHorizontal: 28 }}>
          <Text style={T.label}>NEW · SMART PLAYLISTS</Text>
          <Text style={[T.h1, { fontSize: 32, lineHeight: 36, marginTop: 12 }]}>One playlist that stays in sync with your others.</Text>
          <Text style={[T.body, { color: C.sub, lineHeight: 23, marginTop: 12 }]}>Pick the playlists you want to mix. We keep it up to date for you.</Text>
        </View>
        <View style={{ paddingHorizontal: 28, paddingTop: 28, gap: 16 }}>
          {['Pick 2 or more of your playlists', 'Duplicates are skipped automatically', 'New songs in a source show up here too'].map((t, i) => (
            <View key={t} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: C.s3, alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                <Text style={{ fontFamily: fonts.spotifyBold, fontSize: 13, color: C.green }}>{i + 1}</Text>
              </View>
              <Text style={[T.body, { fontSize: 15 }]}>{t}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingBottom: 32 }}>
        <PrimaryButton
          title="Get started"
          onPress={() => {
            setSeenIntro();
            navigation.navigate('SmartPick', { mode: 'create' });
          }}
        />
      </View>
    </Screen>
  );
}

// ---------------------------------------------------------------- 03 Pick sources / 08 Edit sources
export function SmartPick({ navigation, route }) {
  const { playlists, smart, updateSources, showToast } = useStore();
  const { mode = 'create', id, preselected = [] } = route.params || {};
  const editing = mode === 'edit' ? smart[id] : null;
  const [selected, setSelected] = React.useState(editing ? editing.sourceIds : preselected);
  const [query, setQuery] = React.useState('');

  if (mode === 'edit' && !editing) return <Screen />;

  // keep the user's picking order, which is also the order songs are combined in
  const toggle = (pid) => setSelected((s) => (s.includes(pid) ? s.filter((x) => x !== pid) : [...s, pid]));
  const list = PICKABLE.filter((pid) => playlists[pid].name.toLowerCase().includes(query.trim().toLowerCase()));
  const enough = selected.length >= 2;

  let line1;
  let line2;
  if (editing) {
    const pv = previewChange(playlists, editing, selected);
    line1 = `${plural(selected.length, 'playlist')} · ${plural(pv.songIds.length, 'song')}`;
    const parts = [];
    if (pv.added) parts.push(`+${plural(pv.added, 'new song')}`);
    if (pv.removed) parts.push(`−${plural(pv.removed, 'song')}`);
    // duplicates caused by this change only (the ones already skipped stay skipped)
    const newDupes = Math.max(0, pv.duplicates - editing.duplicates);
    if (pv.added || newDupes) parts.push(`${plural(newDupes, 'duplicate')} skipped`);
    if (!parts.length) parts.push('No changes yet');
    line2 = parts.join(' · ');
  } else {
    const c = combine(playlists, selected, true);
    line1 = `${plural(selected.length, 'playlist')} · ${plural(c.total, 'song')}`;
    line2 = `${plural(c.duplicates, 'duplicate')} will be skipped → ${plural(c.songIds.length, 'song')}`;
  }
  const unchanged = editing && selected.length === editing.sourceIds.length && selected.every((p, i) => p === editing.sourceIds[i]);

  const onNext = () => {
    if (editing) {
      const pv = previewChange(playlists, editing, selected);
      updateSources(id, selected);
      navigation.goBack();
      showToast(pv.added ? `Updating ${editing.name}: +${plural(pv.added, 'song')}` : `${editing.name} updated`);
    } else {
      navigation.navigate('SmartName', { sourceIds: selected });
    }
  };

  return (
    <Screen>
      <TopBar onPress={() => navigation.goBack()} right={editing ? editing.name : 'Step 1 of 2'} />
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16 }}>
        <Text style={T.h1}>{editing ? 'Edit sources' : 'Pick sources'}</Text>
        <Text style={[T.sub, { fontSize: 15, marginTop: 6 }]}>{editing ? `${editing.name} updates as soon as you save.` : 'Choose the playlists to combine.'}</Text>
      </View>
      <View style={{ marginHorizontal: 16, marginBottom: 12, height: 40, borderRadius: 6, backgroundColor: C.s3, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 }}>
        <Feather name="search" size={18} color={C.sub} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search your playlists"
          placeholderTextColor="#8A8A8A"
          style={{ flex: 1, marginLeft: 10, color: C.text, fontFamily: fonts.spotifyRegular, fontSize: 15, outlineStyle: 'none' }}
        />
      </View>
      <FlatList
        data={list}
        keyExtractor={(pid) => pid}
        style={{ flex: 1 }}
        ListEmptyComponent={<Text style={[T.sub, { padding: 16 }]}>No playlists match “{query}”.</Text>}
        renderItem={({ item: pid }) => {
          const p = playlists[pid];
          const on = selected.includes(pid);
          return (
            <Pressable onPress={() => toggle(pid)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 }}>
              <Cover gradient={p.gradient} size={56} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[T.title, on && { color: C.green }]}>{p.name}</Text>
                <Text style={[T.sub, { marginTop: 3 }]}>{plural(p.songIds.length, 'song')}</Text>
              </View>
              <Checkbox on={on} />
            </Pressable>
          );
        }}
      />
      <Footer>
        {enough ? (
          <>
            <Text style={T.title}>{line1}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
              <Feather name="check" size={16} color={C.green} />
              <Text style={[T.sub, { marginLeft: 6 }]}>{line2}</Text>
            </View>
          </>
        ) : (
          <>
            <Text style={T.title}>{selected.length === 0 ? 'Nothing selected yet' : `1 playlist · ${plural(playlists[selected[0]].songIds.length, 'song')}`}</Text>
            <Text style={[T.sub, { marginTop: 4 }]}>Pick at least 2 playlists to combine</Text>
          </>
        )}
        <PrimaryButton title={editing ? 'Save' : 'Next'} disabled={!enough || unchanged} onPress={onNext} style={{ marginTop: 14 }} />
      </Footer>
    </Screen>
  );
}

// ---------------------------------------------------------------- 04 · Name & cover
export function SmartName({ navigation, route }) {
  const { playlists } = useStore();
  const { sourceIds } = route.params;
  const [name, setName] = React.useState('My Smart Mix');
  const [skip, setSkip] = React.useState(true);
  const [autoSync, setAutoSync] = React.useState(true);
  const c = combine(playlists, sourceIds, skip);

  const summary = skip
    ? `${plural(sourceIds.length, 'source')} · ${plural(c.songIds.length, 'song')} · ${plural(c.duplicates, 'duplicate')} skipped`
    : `${plural(sourceIds.length, 'source')} · ${plural(c.total, 'song')} · duplicates kept`;

  return (
    <Screen>
      <TopBar onPress={() => navigation.goBack()} right="Step 2 of 2" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', paddingTop: 28, paddingBottom: 24 }}>
          <Collage gradients={sourceIds.map((pid) => playlists[pid].gradient)} size={200} badge />
        </View>
        <View style={{ paddingHorizontal: 24, paddingTop: 8 }}>
          <Text style={[T.sub, { fontFamily: fonts.spotifyBold, fontSize: 13 }]}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            selectTextOnFocus
            maxLength={40}
            accessibilityLabel="Smart Playlist name"
            style={{ marginTop: 8, paddingBottom: 10, borderBottomWidth: 2, borderBottomColor: C.green, color: C.text, fontFamily: fonts.spotifyBold, fontSize: 28, outlineStyle: 'none' }}
          />
          <Text style={[T.sub, { marginTop: 10 }]}>{summary}</Text>
        </View>
        <View style={{ paddingHorizontal: 24, paddingTop: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.s3 }}>
            <View style={{ flex: 1 }}>
              <Text style={T.title}>Skip duplicates</Text>
              <Text style={[T.small, { marginTop: 3 }]}>Each song appears once</Text>
            </View>
            <Toggle value={skip} onChange={setSkip} label="Skip duplicates" />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14 }}>
            <View style={{ flex: 1 }}>
              <Text style={T.title}>Auto-sync with sources</Text>
              <Text style={[T.small, { marginTop: 3 }]}>New songs in a source are added automatically</Text>
            </View>
            <Toggle value={autoSync} onChange={setAutoSync} label="Auto-sync" />
          </View>
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingBottom: 32 }}>
        <PrimaryButton
          title="Create"
          disabled={!name.trim()}
          onPress={() => navigation.navigate('SmartBuilding', { name: name.trim(), sourceIds, skipDuplicates: skip, autoSync })}
        />
      </View>
    </Screen>
  );
}

// ---------------------------------------------------------------- 04b · Building
export function SmartBuilding({ navigation, route }) {
  const { playlists, createSmart } = useStore();
  const { name, sourceIds, skipDuplicates, autoSync } = route.params;
  const c = combine(playlists, sourceIds, skipDuplicates);
  const [step, setStep] = React.useState(0);
  const progress = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(progress, { toValue: 1, duration: 2000, useNativeDriver: false }).start();
    const t1 = setTimeout(() => setStep(1), 500);
    const t2 = setTimeout(() => setStep(2), 1100);
    const t3 = setTimeout(() => setStep(3), 1600);
    const t4 = setTimeout(() => {
      const id = createSmart({ name, sourceIds, skipDuplicates, autoSync });
      // close the creation flow and open the new playlist on top of Your Library
      navigation.dispatch(StackActions.popToTop());
      navigation.navigate('TabNavigation', { screen: 'StackLibrary', params: { screen: 'SmartPlaylist', params: { id, fresh: true }, initial: false } });
    }, 2100);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const Line = ({ done, text }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', opacity: done === null ? 0.35 : 1 }}>
      {done ? (
        <Feather name="check" size={16} color={C.green} />
      ) : (
        <Spin active={done === false}>
          <Feather name="loader" size={16} color={C.green} />
        </Spin>
      )}
      <Text style={[T.body, { fontSize: 15, marginLeft: 10, color: done ? C.text : C.sub }]}>{text}</Text>
    </View>
  );
  const state = (n) => (step > n ? true : step === n ? false : null);

  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingBottom: 60 }}>
        <Collage gradients={sourceIds.map((pid) => playlists[pid].gradient)} size={200} badge />
        <Text style={[T.h2, { marginTop: 32, textAlign: 'center' }]}>Combining {plural(sourceIds.length, 'playlist')}…</Text>
        <Text style={[T.sub, { fontSize: 15, marginTop: 6 }]}>{name}</Text>
        <View style={{ alignSelf: 'stretch', height: 4, borderRadius: 2, backgroundColor: C.s3, marginTop: 24, overflow: 'hidden' }}>
          <Animated.View style={{ height: 4, backgroundColor: C.green, width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
        </View>
        <View style={{ alignSelf: 'stretch', gap: 12, marginTop: 24 }}>
          <Line done={state(0)} text={`${plural(c.total, 'song')} found`} />
          <Line done={state(1)} text={skipDuplicates ? `${plural(c.duplicates, 'duplicate')} skipped` : 'Duplicates kept'} />
          <Line done={state(2)} text={autoSync ? 'Linking sources for auto-sync' : 'Saving playlist'} />
        </View>
      </View>
    </Screen>
  );
}

