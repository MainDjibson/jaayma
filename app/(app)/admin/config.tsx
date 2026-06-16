import React from 'react';
import { ScrollView, StyleSheet, Alert } from 'react-native';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { GradientButton } from '@/components/ui/GradientButton';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { fetchSettings, updateSetting } from '@/services/configService';
import { CONFIG_KEYS } from '@/constants/config';

export default function AdminConfig(): React.JSX.Element {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [platformFee, setPlatformFee] = React.useState('');
  const [influencerFee, setInfluencerFee] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    setError(null);
    try {
      const settings = await fetchSettings();
      setPlatformFee(String(settings.platformFeePercent));
      setInfluencerFee(String(settings.influencerDefaultPercent));
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const save = async (): Promise<void> => {
    if (!user) return;
    const pf = Number(platformFee);
    const inf = Number(influencerFee);
    if (!Number.isFinite(pf) || pf < 0 || pf > 100 || !Number.isFinite(inf) || inf < 0 || inf > 100) {
      Alert.alert(t('common.error'), '0–100 %');
      return;
    }
    setSaving(true);
    try {
      await updateSetting(CONFIG_KEYS.platformFeePercent, String(pf), user.id);
      await updateSetting(CONFIG_KEYS.influencerDefaultPercent, String(inf), user.id);
      Alert.alert('✓', t('common.save'));
    } catch (e) {
      Alert.alert(t('common.error'), e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Input label={t('admin.platformFee')} value={platformFee} onChangeText={setPlatformFee} keyboardType="numeric" />
      <Input label={t('admin.influencerFee')} value={influencerFee} onChangeText={setInfluencerFee} keyboardType="numeric" />
      <GradientButton title={t('common.save')} onPress={() => void save()} loading={saving} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({ content: { padding: 16, gap: 16 } });
