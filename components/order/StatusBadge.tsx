import React from 'react';
import { Badge } from '@/components/ui/Badge';
import { useTranslation } from '@/hooks/useTranslation';
import { PALETTE } from '@/constants/colors';
import type { OrderStatus } from '@/types';

const COLORS: Record<OrderStatus, string> = {
  pending: PALETTE.warning,
  confirmed: '#3B82F6',
  delivering: PALETTE.gold,
  delivered: PALETTE.success,
  cancelled: '#6B7280',
  disputed: PALETTE.error,
};

export function StatusBadge({ status }: { status: OrderStatus }): React.JSX.Element {
  const { t } = useTranslation();
  return <Badge label={t(`orders.status_${status}`)} color={COLORS[status]} />;
}
