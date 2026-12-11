import * as React from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { device, fonts } from '../constants';
import { useStore } from './store';

export const C = {
  bg: '#121212',
  s1: '#1F1F1F',
  s2: '#282828',
  s3: '#2A2A2A',
  s4: '#3E3E3E',
  line: '#333333',
  text: '#FFFFFF',
  sub: '#B3B3B3',
  dim: '#727272',
  green: '#1ED760',
  greenDark: '#117A37'
};

export const T = StyleSheet.create({
  h1: { fontFamily: fonts.spotifyBold, fontSize: 26, color: C.text, letterSpacing: -0.4 },
  h2: { fontFamily: fonts.spotifyBold, fontSize: 22, color: C.text },
  title: { fontFamily: fonts.spotifyBold, fontSize: 16, color: C.text },
  body: { fontFamily: fonts.spotifyRegular, fontSize: 16, color: C.text },
  sub: { fontFamily: fonts.spotifyRegular, fontSize: 14, color: C.sub },
  small: { fontFamily: fonts.spotifyRegular, fontSize: 13, color: C.sub },
  label: { fontFamily: fonts.spotifyBold, fontSize: 12, color: C.green, letterSpacing: 1.2 }
});

export const TOP_INSET = device.iPhoneNotch ? 50 : 20;

// ---------------------------------------------------------------- covers
let gradientSeq = 0;
export function Gradient({ colors, width, height, radius = 0, vertical = false, style }) {
  const id = React.useMemo(() => `grad${(gradientSeq += 1)}`, []);
  return (
    <View style={[{ width, height, borderRadius: radius, overflow: 'hidden' }, style]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2={vertical ? '0' : '1'} y2="1">
            <Stop offset="0" stopColor={colors[0]} stopOpacity={colors[2] ?? 1} />
            <Stop offset="1" stopColor={colors[1]} stopOpacity={colors[3] ?? 1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

export function Cover({ gradient, size, radius = 0 }) {
  return <Gradient colors={gradient} width={size} height={size} radius={radius} />;
}

// 2x2 collage of the first sources, with an optional green sync badge
export function Collage({ gradients, size, badge = false }) {
  const tiles = [0, 1, 2, 3].map((i) => gradients[i % gradients.length]);
  const half = size / 2;
  const b = Math.max(18, Math.round(size * 0.18));
  return (
    <View style={{ width: size, height: size }}>
      <View style={{ width: size, height: size, flexDirection: 'row', flexWrap: 'wrap' }}>
        {tiles.map((g, i) => (
          // eslint-disable-next-line react/no-array-index-key
          <Cover key={i} gradient={g} size={half} />
        ))}
      </View>
      {badge && (
        <View
          style={{
            position: 'absolute',
            right: -b * 0.25,
            bottom: -b * 0.25,
            width: b,
            height: b,
            borderRadius: b / 2,
            backgroundColor: C.green,
            borderWidth: 2,
            borderColor: C.bg,
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <SyncIcon size={b * 0.55} color="#121212" strokeWidth={2.8} />
        </View>
      )}
    </View>
  );
}

// ---------------------------------------------------------------- icons
export function SyncIcon({ size = 16, color = C.green, strokeWidth = 2.4 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" />
      <Path d="M4 3v5h5" />
      <Path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" />
      <Path d="M20 21v-5h-5" />
    </Svg>
  );
}

export function Spin({ children, active = true }) {
  const v = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (!active) return undefined;
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: false }));
    loop.start();
    return () => loop.stop();
  }, [active, v]);
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return <Animated.View style={{ transform: [{ rotate }] }}>{children}</Animated.View>;
}

export function IconButton({ name, onPress, color = C.text, size = 24, style, label }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityLabel={label || name} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }, style]}>
      <Feather name={name} size={size} color={color} />
    </Pressable>
  );
}

// ---------------------------------------------------------------- controls
export function Checkbox({ on }) {
  return (
    <View
      style={{
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: on ? C.green : 'transparent',
        borderWidth: on ? 0 : 2,
        borderColor: C.dim,
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {on && <Feather name="check" size={15} color="#121212" />}
    </View>
  );
}

export function Toggle({ value, onChange, label }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      onPress={() => onChange(!value)}
      style={{
        width: 48,
        height: 28,
        borderRadius: 14,
        padding: 3,
        backgroundColor: value ? C.green : C.s4,
        alignItems: value ? 'flex-end' : 'flex-start'
      }}
    >
      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF' }} />
    </Pressable>
  );
}

export function PrimaryButton({ title, onPress, disabled = false, style }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: 52,
          borderRadius: 26,
          backgroundColor: disabled ? '#3A3A3A' : C.green,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale: pressed ? 0.98 : 1 }]
        },
        style
      ]}
    >
      <Text style={{ fontFamily: fonts.spotifyBold, fontSize: 16, color: disabled ? '#7A7A7A' : '#121212' }}>{title}</Text>
    </Pressable>
  );
}

export function NewTag({ text = 'NEW' }) {
  return (
    <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: 4, backgroundColor: C.green }}>
      <Text style={{ fontFamily: fonts.spotifyBold, fontSize: 11, color: '#121212', letterSpacing: 0.5 }}>{text}</Text>
    </View>
  );
}

export function Chip({ text, active = false, smart = false, onPress }) {
  const border = smart ? { borderWidth: 1, borderColor: C.green } : null;
  return (
    <Pressable
      onPress={onPress}
      style={[
        { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16, backgroundColor: active ? C.green : smart ? 'transparent' : C.s3 },
        border
      ]}
    >
      <Text style={{ fontFamily: fonts.spotifyBold, fontSize: 13, color: active ? '#121212' : smart ? C.green : C.text }}>{text}</Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------- song row
export function SongRow({ song, gradient, highlight = null, onPress, onMore }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 7,
          backgroundColor: highlight ? 'rgba(30,215,96,0.12)' : pressed ? '#1A1A1A' : 'transparent'
        }
      ]}
    >
      <Cover gradient={gradient} size={48} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text numberOfLines={1} style={[T.body, highlight && { fontFamily: fonts.spotifyBold }]}>
          {song.title}
        </Text>
        {highlight ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.green, marginRight: 6 }} />
            <Text style={[T.sub, { color: C.green, fontFamily: fonts.spotifyBold }]}>{highlight}</Text>
          </View>
        ) : (
          <Text numberOfLines={1} style={[T.sub, { marginTop: 2 }]}>
            {song.artist}
          </Text>
        )}
      </View>
      <IconButton name="more-vertical" size={20} color={C.sub} onPress={onMore} label={`More options for ${song.title}`} />
    </Pressable>
  );
}

// ---------------------------------------------------------------- bottom sheet
// Used by screens presented as transparent modals. Tapping the dimmed area or
// the handle closes it, like swiping down.
export function Sheet({ children, onClose }) {
  const navigation = useNavigation();
  const y = React.useRef(new Animated.Value(500)).current;
  const close = onClose || (() => navigation.goBack());
  React.useEffect(() => {
    Animated.timing(y, { toValue: 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [y]);
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <Pressable accessibilityLabel="Close" onPress={close} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.62)' }]} />
      <Animated.View
        style={{
          backgroundColor: C.s2,
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          paddingHorizontal: 16,
          paddingTop: 10,
          paddingBottom: device.iPhoneNotch ? 36 : 24,
          transform: [{ translateY: y }]
        }}
      >
        <Pressable onPress={close} hitSlop={12} style={{ alignSelf: 'center', paddingVertical: 4 }} accessibilityLabel="Swipe down to close">
          <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: '#5A5A5A' }} />
        </Pressable>
        {children}
      </Animated.View>
    </View>
  );
}

export function SheetHeader({ cover, title, subtitle }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4, paddingTop: 16, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: '#3A3A3A' }}>
      {cover}
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Text style={T.title}>{title}</Text>
        <Text style={[T.small, { marginTop: 2 }]}>{subtitle}</Text>
      </View>
    </View>
  );
}

export function MenuItem({ icon, iconNode, text, desc, onPress, right, highlight = false, tag }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 13,
          paddingHorizontal: highlight ? 12 : 4,
          marginHorizontal: highlight ? -8 : 0,
          borderRadius: 10,
          backgroundColor: highlight ? '#333333' : pressed ? '#303030' : 'transparent',
          borderWidth: highlight ? 1.5 : 0,
          borderColor: C.green
        }
      ]}
    >
      <View style={{ width: 24, alignItems: 'center', marginRight: 16 }}>{iconNode || <Feather name={icon} size={22} color={C.text} />}</View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[T.body, highlight && { fontFamily: fonts.spotifyBold }]}>{text}</Text>
          {tag && <View style={{ marginLeft: 8 }}>{tag}</View>}
        </View>
        {desc ? <Text style={[T.small, { marginTop: 2 }]}>{desc}</Text> : null}
      </View>
      {right}
    </Pressable>
  );
}

// ---------------------------------------------------------------- toast
export function Toast() {
  const { toast, hideToast } = useStore();
  if (!toast) return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 12, right: 12, bottom: 150, alignItems: 'center' }}>
      <View
        key={toast.key}
        style={{
          width: '100%',
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 12,
          paddingHorizontal: 14,
          borderRadius: 8,
          backgroundColor: '#FFFFFF',
          shadowColor: '#000',
          shadowOpacity: 0.4,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 }
        }}
      >
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
          <SyncIcon size={15} color="#121212" strokeWidth={2.6} />
        </View>
        <Text style={{ flex: 1, fontFamily: fonts.spotifyBold, fontSize: 14, color: '#121212' }}>{toast.text}</Text>
        {toast.action && (
          <Pressable
            onPress={() => {
              hideToast();
              toast.action.onPress();
            }}
            hitSlop={10}
          >
            <Text style={{ fontFamily: fonts.spotifyBold, fontSize: 14, color: C.greenDark }}>{toast.action.label}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
