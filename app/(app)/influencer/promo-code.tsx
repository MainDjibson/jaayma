import React from 'react';
import { View, Text, ScrollView, StyleSheet, Share, Alert } from 'react-native';
import { useTranslation } from '@/hooks/useTranslation';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';
import { GradientCard } from '@/components/ui/GradientCard';
import { GradientButton } from '@/components/ui/GradientButton';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { fetchMyPromoCode, createPromoCode } from '@/services/promoService';
import { generateCode } from '@/utils/generateCode';
import type { PromoCode } from '@/types';

export default function PromoCodeScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [promo, setPromo] = React.useState<PromoCode | null>(null);
  const [newCode, setNewCode] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    if (!user) return;
    setError(null);
    try {
      const code = await fetchMyPromoCode(user.id);
      setPromo(code);
      if (!code) {
        const base = user.full_name.split(' ')[0]?.toUpperCase().replace(/[^A-Z]/g, '') ?? 'JAAYMA';
        setNewCode(`${base}${generateCode(3)}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [user, t]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const create = async (): Promise<void> => {
    if (!user || !newCode.trim()) return;
    setSaving(true);
    try {
      setPromo(await createPromoCode(user.id, newCode));
    } catch (e) {
      Alert.alert(t('common.error'), e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {promo ? (
        <>
          <GradientCard>
            <Text style={styles.cardLabel}>{t('influencer.myCode')}</Text>
            <Text style={styles.code}>{promo.code}</Text>
            <Text style={styles.usage}>
              {t('influencer.usageCount')}: {promo.usage_count}
            </Text>
          </GradientCard>
          <GradientButton
            title={t('influencer.share')}
            onPress={() => {
              void Share.share({ message: `Utilise mon code ${promo.code} sur JAAYMA ! 🛒` });
            }}
          />
        </>
      ) : (
        <View style={styles.createWrap}>
          <Text style={[styles.hint, { color: colors.textSecondary }]}>{t('influencer.myCode')}</Text>
          <Input value={newCode} onChangeText={setNewCode} autoCapitalize="characters" />
          <GradientButton title={t('common.save')} onPress={() => void create()} loading={saving} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  cardLabel: { color: '#F0EDD4', fontFamily: 'Inter-Medium', fontSize: 13 },
  code: { color: '#FFFFFF', fontFamily: 'Inter-Bold', fontSize: 34, marginVertical: 8, letterSpacing: 2 },
  usage: { color: '#F0EDD4', fontFamily: 'Inter-Regular', fontSize: 13 },
  createWrap: { gap: 14 },
  hint: { fontFamily: 'Inter-Medium', fontSize: 14 },
});
