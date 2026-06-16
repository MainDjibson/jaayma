import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { PALETTE } from '@/constants/colors';
import type { UserRole } from '@/types';

interface TabItem {
  key: string;
  route: string;
  icon: keyof typeof Ionicons.glyphMap;
  labelKey: string;
}

const TABS_BY_ROLE: Record<UserRole, TabItem[]> = {
  buyer: [
    { key: 'home', route: '/(app)', icon: 'storefront-outline', labelKey: 'home.products' },
    { key: 'cart', route: '/(app)/cart', icon: 'cart-outline', labelKey: 'cart.title' },
    { key: 'notif', route: '/(app)/notifications', icon: 'notifications-outline', labelKey: 'notifications.title' },
    { key: 'profile', route: '/(app)/profile', icon: 'person-outline', labelKey: 'profile.title' },
  ],
  seller: [
    { key: 'dash', route: '/(app)/seller/dashboard', icon: 'speedometer-outline', labelKey: 'dashboard.title' },
    { key: 'products', route: '/(app)/seller/products', icon: 'pricetags-outline', labelKey: 'product.myProducts' },
    { key: 'orders', route: '/(app)/seller/orders', icon: 'receipt-outline', labelKey: 'orders.title' },
    { key: 'wallet', route: '/(app)/seller/wallet', icon: 'wallet-outline', labelKey: 'wallet.title' },
    { key: 'profile', route: '/(app)/profile', icon: 'person-outline', labelKey: 'profile.title' },
  ],
  influencer: [
    { key: 'dash', route: '/(app)/influencer/dashboard', icon: 'speedometer-outline', labelKey: 'dashboard.title' },
    { key: 'code', route: '/(app)/influencer/promo-code', icon: 'pricetag-outline', labelKey: 'influencer.myCode' },
    { key: 'catalog', route: '/(app)/influencer/catalog', icon: 'share-social-outline', labelKey: 'influencer.catalog' },
    { key: 'wallet', route: '/(app)/influencer/wallet', icon: 'wallet-outline', labelKey: 'wallet.title' },
    { key: 'profile', route: '/(app)/profile', icon: 'person-outline', labelKey: 'profile.title' },
  ],
  deliverer: [
    { key: 'dash', route: '/(app)/deliverer/dashboard', icon: 'bicycle-outline', labelKey: 'delivery.myDeliveries' },
    { key: 'profile', route: '/(app)/profile', icon: 'person-outline', labelKey: 'profile.title' },
  ],
  manager: [
    { key: 'dash', route: '/(app)/manager/dashboard', icon: 'speedometer-outline', labelKey: 'dashboard.title' },
    { key: 'orders', route: '/(app)/manager/orders', icon: 'receipt-outline', labelKey: 'orders.title' },
    { key: 'deliveries', route: '/(app)/manager/deliveries', icon: 'bicycle-outline', labelKey: 'delivery.title' },
    { key: 'users', route: '/(app)/manager/users', icon: 'people-outline', labelKey: 'dashboard.users' },
    { key: 'disputes', route: '/(app)/manager/disputes', icon: 'alert-circle-outline', labelKey: 'dashboard.disputes' },
  ],
  super_admin: [
    { key: 'dash', route: '/(app)/admin/dashboard', icon: 'speedometer-outline', labelKey: 'dashboard.title' },
    { key: 'users', route: '/(app)/admin/users', icon: 'people-outline', labelKey: 'dashboard.users' },
    { key: 'config', route: '/(app)/admin/config', icon: 'settings-outline', labelKey: 'admin.config' },
    { key: 'reports', route: '/(app)/admin/reports', icon: 'bar-chart-outline', labelKey: 'admin.reports' },
    { key: 'profile', route: '/(app)/profile', icon: 'person-outline', labelKey: 'profile.title' },
  ],
};

export function BottomTabs(): React.JSX.Element | null {
  const { colors } = useTheme();
  const { role } = useAuth();
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();

  if (!role) return null;
  const tabs = TABS_BY_ROLE[role];

  return (
    <View style={[styles.bar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      {tabs.map((tab) => {
        const cleanRoute = tab.route.replace('/(app)', '') || '/';
        const active = pathname === cleanRoute || (cleanRoute !== '/' && pathname.startsWith(cleanRoute));
        const color = active ? PALETTE.gold : colors.textSecondary;
        return (
          <Pressable key={tab.key} style={styles.tab} onPress={() => router.push(tab.route as never)}>
            <Ionicons name={tab.icon} size={22} color={color} />
            <Text style={[styles.label, { color }]} numberOfLines={1}>
              {t(tab.labelKey)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingBottom: 18,
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  label: { fontFamily: 'Inter-Medium', fontSize: 10 },
});
