import React from 'react';
import { View, Text, Modal, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { UserList } from '@/components/layout/UserList';
import { GradientButton } from '@/components/ui/GradientButton';
import { Input } from '@/components/ui/Input';
import { supabase } from '@/services/supabase';
import { isValidEmail, isValidPassword } from '@/utils/validators';
import { PALETTE, RADIUS } from '@/constants/colors';
import type { UserRole } from '@/types';

// Le super admin peut créer tous les rôles (manager, deliverer inclus)
const CREATABLE: UserRole[] = ['manager', 'deliverer', 'seller', 'buyer', 'influencer'];

export default function AdminUsers(): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [show, setShow] = React.useState(false);
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [role, setRole] = React.useState<UserRole>('manager');
  const [saving, setSaving] = React.useState(false);
  const [reloadKey, setReloadKey] = React.useState(0);

  const create = async (): Promise<void> => {
    if (!isValidEmail(email) || !isValidPassword(password) || !fullName.trim()) {
      Alert.alert(t('common.error'), `${t('auth.invalidEmail')} / ${t('auth.shortPassword')}`);
      return;
    }
    setSaving(true);
    try {
      // Création via l'Edge Function pour hasher le mot de passe côté serveur
      const { error } = await supabase.functions.invoke('auth-login', {
        body: { action: 'admin_create', full_name: fullName.trim(), email, phone, password, role },
      });
      if (error) throw new Error(error.message);
      setShow(false);
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setReloadKey((k) => k + 1);
    } catch (e) {
      Alert.alert(t('common.error'), e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <UserList
        key={reloadKey}
        header={<GradientButton title={t('admin.createUser')} onPress={() => setShow(true)} />}
      />

      <Modal visible={show} transparent animationType="slide" onRequestClose={() => setShow(false)}>
        <View style={styles.overlay}>
          <ScrollView style={[styles.sheet, { backgroundColor: colors.surface }]} contentContainerStyle={styles.sheetContent}>
            <Text style={[styles.title, { color: colors.text }]}>{t('admin.createUser')}</Text>
            <Input label={t('auth.fullName')} value={fullName} onChangeText={setFullName} />
            <Input label={t('auth.email')} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            <Input label={t('auth.phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Input label={t('auth.password')} value={password} onChangeText={setPassword} secureTextEntry />
            <View style={styles.roleRow}>
              {CREATABLE.map((r) => (
                <Pressable
                  key={r}
                  onPress={() => setRole(r)}
                  style={[
                    styles.roleBtn,
                    {
                      backgroundColor: role === r ? PALETTE.green : colors.background,
                      borderColor: role === r ? PALETTE.green : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.roleText, { color: role === r ? '#FFFFFF' : colors.text }]}>{r}</Text>
                </Pressable>
              ))}
            </View>
            <GradientButton title={t('common.save')} onPress={() => void create()} loading={saving} />
            <Pressable onPress={() => setShow(false)}>
              <Text style={[styles.cancel, { color: colors.textSecondary }]}>{t('common.cancel')}</Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  sheetContent: { padding: 20, gap: 12 },
  title: { fontFamily: 'Inter-SemiBold', fontSize: 18 },
  roleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  roleBtn: { borderWidth: 1, borderRadius: RADIUS.standard, paddingHorizontal: 12, paddingVertical: 8 },
  roleText: { fontFamily: 'Inter-Medium', fontSize: 12 },
  cancel: { fontFamily: 'Inter-Medium', fontSize: 14, textAlign: 'center', paddingVertical: 8 },
});
