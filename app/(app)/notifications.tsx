import React from 'react';
import { useTranslation } from '@/hooks/useTranslation';
import { EmptyState } from '@/components/ui/EmptyState';

export default function NotificationsScreen(): React.JSX.Element {
  const { t } = useTranslation();
  return <EmptyState icon="notifications-outline" message={t('notifications.empty')} />;
}
