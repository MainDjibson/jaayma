import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { MetricCard } from '@/components/metrics/MetricCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { fetchMyPromoCode } from '@/services/promoService';
import { fetchBalance, fetchTransactions } from '@/services/walletService';
import { formatCurrency } from '@/utils/formatCurrency';
import type { PromoCode } from '@/types';

export default function InfluencerDashboard(): React.JSX.Element {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [promo, setPromo] = React.useState<PromoCode | null>(null);
  const [balance, setBalance] = React.useState(0);
  const [earnings, setEarnings] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    if (!user) return;
    setError(null);
    try {
      const [code, bal, txs] = await Promise.all([
        fetchMyPromoCode(user.id),
        fetchBalance(user.id),
        fetchTransactions(user.id),
      ]);
      setPromo(code);
      setBalance(bal);
      setEarnings(txs.filter((tx) => tx.type === 'commission').reduce((s, tx) => s + tx.amount, 0));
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

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <MetricCard label={t('wallet.balance')} value={formatCurrency(balance)} icon="wallet-outline" />
        <MetricCard label={t('influencer.earnings')} value={formatCurrency(earnings)} icon="trending-up-outline" />
      </View>
      <View style={styles.row}>
        <MetricCard label={t('influencer.myCode')} value={promo?.code ?? '—'} icon="pricetag-outline" />
        <MetricCard label={t('influencer.usageCount')} value={String(promo?.usage_count ?? 0)} icon="people-outline" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
});
