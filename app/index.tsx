import React from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { HOME_BY_ROLE } from '@/constants/routes';

export default function Index(): React.JSX.Element {
  const { isLoggedIn, role } = useAuth();
  if (!isLoggedIn || !role) return <Redirect href="/(auth)/login" />;
  return <Redirect href={HOME_BY_ROLE[role] as never} />;
}
