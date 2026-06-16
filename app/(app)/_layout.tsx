import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Slot, Redirect } from 'expo-router';
import { SafeAreaWrapper } from '@/components/layout/SafeAreaWrapper';
import { Header } from '@/components/layout/Header';
import { BottomTabs } from '@/components/layout/BottomTabs';
import { useAuth } from '@/hooks/useAuth';

export default function AppLayout(): React.JSX.Element {
  const { isLoggedIn } = useAuth();
  if (!isLoggedIn) return <Redirect href="/(auth)/login" />;

  return (
    <SafeAreaWrapper>
      <Header />
      <View style={styles.content}>
        <Slot />
      </View>
      <BottomTabs />
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({ content: { flex: 1 } });
