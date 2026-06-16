import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { CategoryPill } from '@/components/product/CategoryPill';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { fetchUsers, setUserActive } from '@/services/userService';
import { PALETTE, RADIUS } from '@/constants/colors';
import type { User, UserRole } from '@/types';

const ROLES: UserRole[] = ['buyer', 'seller', 'influencer', 'deliverer', 'manager'];

interface Props {
  header?: React.ReactElement;
}

export function UserList({ header }: Props): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [users, setUsers] = React.useState<User[]>([]);
  const [role, setRole] = React.useState<UserRole | null>(null);
  const [search, setSearch] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    setError(null);
    try {
      setUsers(await fetchUsers({ role: role ?? undefined, search: search || undefined }));
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [role, search, t]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const toggleActive = async (user: User): Promise<void> => {
    await setUserActive(user.id, !user.is_active);
    void load();
  };

  return (
    <FlatList
      data={users}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View style={styles.headerWrap}>
          {header}
          <Input placeholder={t('common.search')} value={search} onChangeText={setSearch} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pills}>
            <CategoryPill label={t('common.all')} active={role === null} onPress={() => setRole(null)} />
            {ROLES.map((r) => (
              <CategoryPill key={r} label={r} active={role === r} onPress={() => setRole(r)} />
            ))}
          </ScrollView>
        </View>
      }
      ListEmptyComponent={<EmptyState icon="people-outline" message={t('common.empty')} />}
      renderItem={({ item }) => (
        <View style={[styles.card, { backgroundColor: colors.surface, opacity: item.is_active ? 1 : 0.55 }]}>
          <Avatar name={item.full_name} uri={item.avatar_url} size={42} />
          <View style={styles.body}>
            <Text style={[styles.name, { color: colors.text }]}>{item.full_name}</Text>
            <Text style={[styles.email, { color: colors.textSecondary }]} numberOfLines={1}>
              {item.email}
            </Text>
            <Badge label={item.role} color={PALETTE.gold} />
          </View>
          <Pressable
            style={[styles.toggleBtn, { borderColor: item.is_active ? colors.error : PALETTE.success }]}
            onPress={() => void toggleActive(item)}
          >
            <Text
              style={[styles.toggleText, { color: item.is_active ? colors.error : PALETTE.success }]}
            >
              {item.is_active ? t('admin.deactivate') : t('admin.activate')}
            </Text>
          </Pressable>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10, flexGrow: 1 },
  headerWrap: { gap: 12, marginBottom: 12 },
  pills: { flexGrow: 0 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: RADIUS.card, padding: 14 },
  body: { flex: 1, gap: 3 },
  name: { fontFamily: 'Inter-Medium', fontSize: 14 },
  email: { fontFamily: 'Inter-Regular', fontSize: 12 },
  toggleBtn: { borderWidth: 1, borderRadius: RADIUS.standard, paddingHorizontal: 10, paddingVertical: 6 },
  toggleText: { fontFamily: 'Inter-Medium', fontSize: 11 },
});
