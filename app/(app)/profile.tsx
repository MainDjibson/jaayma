import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { GradientButton } from '@/components/ui/GradientButton';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { PALETTE, RADIUS } from '@/constants/colors';

export default function ProfileScreen(): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [confirmLogout, setConfirmLogout] = React.useState(false);

  if (!user) return <View />;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.headerWrap}>
        <Avatar name={user.full_name} uri={user.avatar_url} size={84} />
        <Text style={[styles.name, { color: colors.text }]}>{user.full_name}</Text>
        <Text style={[styles.email, { color: colors.textSecondary }]}>{user.email}</Text>
        <Badge label={user.role} color={PALETTE.gold} />
      </View>

      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <ThemeToggle />
      </View>

      <GradientButton title={t('common.logout')} onPress={() => setConfirmLogout(true)} />

      <ConfirmModal
        visible={confirmLogout}
        title={t('common.logout')}
        message={`${t('common.confirm')} ?`}
        destructive
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
          router.replace('/(auth)/login' as never);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 18 },
  headerWrap: { alignItems: 'center', gap: 8, marginTop: 12 },
  name: { fontFamily: 'Inter-Bold', fontSize: 20 },
  email: { fontFamily: 'Inter-Regular', fontSize: 13 },
  section: { borderRadius: RADIUS.card, padding: 18 },
});
