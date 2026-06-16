import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { PALETTE } from '@/constants/colors';

export function LoadingSpinner(): React.JSX.Element {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={PALETTE.gold} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
});
