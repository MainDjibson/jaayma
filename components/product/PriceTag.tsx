import React from 'react';
import { Text, type TextStyle } from 'react-native';
import { formatCurrency } from '@/utils/formatCurrency';
import { PALETTE } from '@/constants/colors';

interface Props {
  amount: number;
  size?: number;
  style?: TextStyle;
}

export function PriceTag({ amount, size = 16, style }: Props): React.JSX.Element {
  return (
    <Text style={[{ fontFamily: 'Inter-Bold', fontSize: size, color: PALETTE.gold }, style]}>
      {formatCurrency(amount)}
    </Text>
  );
}
