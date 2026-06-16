import React from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { RADIUS } from '@/constants/colors';
import { PriceTag } from './PriceTag';
import type { Product } from '@/types';

interface Props {
  product: Product;
  onPress: () => void;
}

export function ProductCard({ product, onPress }: Props): React.JSX.Element {
  const { colors, isDark } = useTheme();
  const image = product.images?.[0];

  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.surface }, !isDark && styles.shadow]}
    >
      {image ? (
        <Image source={{ uri: image }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder, { backgroundColor: colors.background }]}>
          <Ionicons name="image-outline" size={32} color={colors.textSecondary} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {product.title}
        </Text>
        <PriceTag amount={product.price} size={14} />
        {product.stock <= 0 ? (
          <Text style={[styles.outOfStock, { color: colors.error }]}>Rupture</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: RADIUS.card, overflow: 'hidden', margin: 6 },
  shadow: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  image: { width: '100%', height: 130 },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  body: { padding: 10, gap: 4 },
  title: { fontFamily: 'Inter-Medium', fontSize: 13, lineHeight: 18 },
  outOfStock: { fontFamily: 'Inter-Medium', fontSize: 11 },
});
