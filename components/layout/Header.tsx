import React from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { PALETTE } from '@/constants/colors';
import { Logo } from './Logo';

/** Header global : logo + JAAYMA + switch FR/EN animé */
export function Header(): React.JSX.Element {
  const { colors } = useTheme();
  const { lang, setLang } = useTranslation();
  const anim = React.useRef(new Animated.Value(lang === 'fr' ? 0 : 1)).current;

  const switchLang = (next: 'fr' | 'en'): void => {
    setLang(next);
    Animated.timing(anim, {
      toValue: next === 'fr' ? 0 : 1,
      duration: 180,
      useNativeDriver: false,
    }).start();
  };

  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [2, 32] });

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <Logo size={30} />
      <Text style={[styles.title, { color: PALETTE.gold }]}>JAAYMA</Text>
      <View style={[styles.toggle, { backgroundColor: colors.background, borderColor: colors.border }]}>
        <Animated.View
          style={[styles.thumb, { backgroundColor: PALETTE.gold, transform: [{ translateX }] }]}
        />
        <Pressable style={styles.langBtn} onPress={() => switchLang('fr')}>
          <Text style={[styles.langText, { color: lang === 'fr' ? '#FFFFFF' : colors.textSecondary }]}>FR</Text>
        </Pressable>
        <Pressable style={styles.langBtn} onPress={() => switchLang('en')}>
          <Text style={[styles.langText, { color: lang === 'en' ? '#FFFFFF' : colors.textSecondary }]}>EN</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { fontFamily: 'Inter-SemiBold', fontSize: 20 },
  toggle: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    padding: 2,
    position: 'relative',
    width: 66,
    height: 30,
  },
  thumb: { position: 'absolute', top: 2, width: 30, height: 24, borderRadius: 12 },
  langBtn: { width: 31, alignItems: 'center', justifyContent: 'center' },
  langText: { fontFamily: 'Inter-SemiBold', fontSize: 12 },
});
