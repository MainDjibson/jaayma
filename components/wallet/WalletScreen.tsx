import React from 'react';
import { FlatList, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { BalanceCard } from '@/components/wallet/BalanceCard';
import { TransactionItem } from '@/components/wallet/TransactionItem';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { fetchBalance, fetchTransactions } from '@/services/walletService';
import type { Transaction } from '@/types';

export function WalletScreen(): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [balance, setBalance] = React.useState(0);
  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    if (!user) return;
    setError(null);
    try {
      const [bal, txs] = await Promise.all([fetchBalance(user.id), fetchTransactions(user.id)]);
      setBalance(bal);
      setTransactions(txs);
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
    <FlatList
      data={transactions}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <>
          <BalanceCard balance={balance} />
          <Text style={[styles.historyTitle, { color: colors.text }]}>{t('wallet.history')}</Text>
        </>
      }
      ListEmptyComponent={<EmptyState icon="wallet-outline" message={t('wallet.noTransactions')} />}
      renderItem={({ item }) => <TransactionItem transaction={item} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, flexGrow: 1 },
  historyTitle: { fontFamily: 'Inter-SemiBold', fontSize: 16, marginTop: 20, marginBottom: 8 },
});
