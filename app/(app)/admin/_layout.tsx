import React from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { Slot, useRouter, usePathname } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { GRADIENT, RADIUS } from '@/constants/colors';

interface AdminTab {
  key: string;
  route: string;
  icon: keyof typeof Ionicons.glyphMap;
  labelKey: string;
}

const ADMIN_TABS: AdminTab[] = [
  { key: 'dashboard', route: '/(app)/admin/dashboard', icon: 'speedometer-outline', labelKey: 'dashboard.title' },
  { key: 'users',     route: '/(app)/admin/users',     icon: 'people-outline',       labelKey: 'dashboard.users' },
  { key: 'reports',   route: '/(app)/admin/reports',   icon: 'bar-chart-outline',    labelKey: 'admin.reports' },
  { key: 'config',    route: '/(app)/admin/config',    icon: 'settings-outline',     labelKey: 'admin.config' },
];

export default function AdminLayout(): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();

  // Animated underline pill
  const activeIndex = ADMIN_TABS.findIndex((tab) => {
    const seg = tab.route.replace('/(app)/admin/', '');
    return pathname.endsWith(seg);
  });
  const currentIndex = Math.max(activeIndex, 0);
  const animIndex = React.useRef(new Animated.Value(currentIndex)).current;

  React.useEffect(() => {
    Animated.spring(animIndex, {
      toValue: currentIndex,
      useNativeDriver: true,
      tension: 60,
      friction: 10,
    }).start();
  }, [currentIndex, animIndex]);

  const TAB_WIDTH = 100 / ADMIN_TABS.length;

  return (
    <View style={styles.root}>
      {/* ── Bandeau gradient admin ── */}
      <LinearGradient
        colors={GRADIENT.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.banner}
      >
        <Ionicons name="shield-checkmark-outline" size={18} color="rgba(255,255,255,0.85)" />
        <Text style={styles.bannerTitle}>Administration</Text>
        <Text style={styles.bannerSub}>JAAYMA</Text>
      </LinearGradient>

      {/* ── Top tabs ── */}
      <View style={[styles.tabBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {/* Pill animée */}
        <Animated.View
          style={[
            styles.activePill,
            {
              width: `${TAB_WIDTH}%`,
              transform: [
                {
                  translateX: animIndex.interpolate({
                    inputRange: ADMIN_TABS.map((_, i) => i),
                    outputRange: ADMIN_TABS.map((_, i) => {
                      // approximated — will be refined by layout
                      return 0; // overridden by percentage width trick below
                    }),
                  }),
                },
              ],
            },
          ]}
          pointerEvents="none"
        />

        {ADMIN_TABS.map((tab, idx) => {
          const seg = tab.route.replace('/(app)/admin/', '');
          const active = pathname.endsWith(seg);
          return (
            <Pressable
              key={tab.key}
              style={styles.tab}
              onPress={() => router.push(tab.route as never)}
            >
              <LinearGradient
                colors={active ? GRADIENT.primary : (['transparent', 'transparent'] as unknown as readonly [string, string])}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.tabInner, active && styles.tabInnerActive]}
              >
                <Ionicons
                  name={tab.icon}
                  size={18}
                  color={active ? '#FFFFFF' : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.tabLabel,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {t(tab.labelKey)}
                </Text>
              </LinearGradient>
            </Pressable>
          );
        })}
      </View>

      {/* ── Contenu de la page active ── */}
      <View style={[styles.content, { backgroundColor: colors.background }]}>
        <Slot />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  // Bandeau gradient
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bannerTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: 15,
    color: '#FFFFFF',
    letterSpacing: 0.5,
    flex: 1,
  },
  bannerSub: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    letterSpacing: 1,
  },

  // Top tab bar
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,
  },
  activePill: {
    // unused – we use LinearGradient inside each tab instead
    display: 'none',
  },
  tab: {
    flex: 1,
  },
  tabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: RADIUS.standard,
  },
  tabInnerActive: {
    shadowColor: '#1B4332',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  tabLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
  },

  content: { flex: 1 },
});
