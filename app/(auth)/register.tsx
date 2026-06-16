import React from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaWrapper } from '@/components/layout/SafeAreaWrapper';
import { Input } from '@/components/ui/Input';
import { GradientButton } from '@/components/ui/GradientButton';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuthStore } from '@/stores/authStore';
import { register } from '@/services/authService';
import { isValidEmail, isValidPassword } from '@/utils/validators';
import { HOME_BY_ROLE } from '@/constants/routes';
import { PALETTE, RADIUS } from '@/constants/colors';

type FreeRole = 'buyer' | 'seller' | 'influencer';

export default function RegisterScreen(): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [role, setRole] = React.useState<FreeRole>('buyer');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const ROLES: { value: FreeRole; labelKey: string }[] = [
    { value: 'buyer', labelKey: 'auth.roleBuyer' },
    { value: 'seller', labelKey: 'auth.roleSeller' },
    { value: 'influencer', labelKey: 'auth.roleInfluencer' },
  ];

  const submit = async (): Promise<void> => {
    setError(null);
    if (!isValidEmail(email)) {
      setError(t('auth.invalidEmail'));
      return;
    }
    if (!isValidPassword(password)) {
      setError(t('auth.shortPassword'));
      return;
    }
    setLoading(true);
    try {
      const session = await register({ full_name: fullName.trim(), email, password, phone: phone || undefined, role });
      setSession(session);
      router.replace(HOME_BY_ROLE[session.user.role] as never);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaWrapper>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={[styles.title, { color: colors.text }]}>{t('auth.register')}</Text>

          <Input label={t('auth.fullName')} value={fullName} onChangeText={setFullName} />
          <Input
            label={t('auth.email')}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Input label={t('auth.phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <Input label={t('auth.password')} value={password} onChangeText={setPassword} secureTextEntry />

          <Text style={[styles.roleLabel, { color: colors.textSecondary }]}>{t('auth.role')}</Text>
          <View style={styles.roleRow}>
            {ROLES.map((r) => (
              <Pressable
                key={r.value}
                onPress={() => setRole(r.value)}
                style={[
                  styles.roleBtn,
                  {
                    backgroundColor: role === r.value ? PALETTE.green : colors.surface,
                    borderColor: role === r.value ? PALETTE.green : colors.border,
                  },
                ]}
              >
                <Text style={[styles.roleText, { color: role === r.value ? '#FFFFFF' : colors.text }]}>
                  {t(r.labelKey)}
                </Text>
              </Pressable>
            ))}
          </View>

          {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

          <GradientButton title={t('auth.register')} onPress={() => void submit()} loading={loading} />

          <Pressable onPress={() => router.back()}>
            <Text style={[styles.link, { color: PALETTE.gold }]}>{t('auth.hasAccount')}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 14 },
  title: { fontFamily: 'Inter-Bold', fontSize: 24, textAlign: 'center', marginBottom: 8 },
  roleLabel: { fontFamily: 'Inter-Medium', fontSize: 13 },
  roleRow: { flexDirection: 'row', gap: 10 },
  roleBtn: {
    flex: 1,
    borderRadius: RADIUS.standard,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  roleText: { fontFamily: 'Inter-Medium', fontSize: 13 },
  error: { fontFamily: 'Inter-Regular', fontSize: 13, textAlign: 'center' },
  link: { fontFamily: 'Inter-Medium', fontSize: 14, textAlign: 'center', marginTop: 8 },
});
