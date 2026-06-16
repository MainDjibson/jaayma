import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { RADIUS, PALETTE } from '@/constants/colors';

interface Props {
  visible: boolean;
  title: string;
  message?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export function ConfirmModal({ visible, title, message, onConfirm, onCancel, destructive }: Props): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={[styles.box, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {message ? <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text> : null}
          <View style={styles.row}>
            <Pressable style={[styles.btn, { borderColor: colors.border }]} onPress={onCancel}>
              <Text style={[styles.btnText, { color: colors.textSecondary }]}>{t('common.cancel')}</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, { backgroundColor: destructive ? colors.error : PALETTE.gold, borderColor: 'transparent' }]}
              onPress={onConfirm}
            >
              <Text style={[styles.btnText, { color: '#FFFFFF' }]}>{t('common.confirm')}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  box: { width: '100%', borderRadius: RADIUS.card, padding: 22, gap: 10 },
  title: { fontFamily: 'Inter-SemiBold', fontSize: 17 },
  message: { fontFamily: 'Inter-Regular', fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', gap: 12, marginTop: 10 },
  btn: {
    flex: 1,
    borderRadius: RADIUS.standard,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnText: { fontFamily: 'Inter-SemiBold', fontSize: 14 },
});
