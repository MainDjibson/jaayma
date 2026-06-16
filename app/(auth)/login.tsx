import React from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaWrapper } from '@/components/layout/SafeAreaWrapper';
import { Logo } from '@/components/layout/Logo';
import { Input } from '@/components/ui/Input';
import { GradientButton } from '@/components/ui/GradientButton';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuthStore } from '@/stores/authStore';
import { login } from '@/services/authService';
import { isValidEmail } from '@/utils/validators';
import { HOME_BY_ROLE } from '@/constants/routes';
import { PALETTE } from '@/constants/colors';

export default function LoginScreen(): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const submit = async (): Promise<void> => {
    setError(null);
    if (!isValidEmail(email)) {
      setError(t('auth.invalidEmail'));
      return;
    }
    setLoading(true);
    try {
      const session = await login(email, password);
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
          <View style={styles.logoWrap}>
            <Logo size={80} />
            <Text style={[styles.brand, { color: PALETTE.gold }]}>JAAYMA</Text>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>{t('home.subtitle')}</Text>
          </View>

          <Input
            label={t('auth.email')}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="email@exemple.com"
          />
          <Input
            label={t('auth.password')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
          />

          {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

          <GradientButton title={t('auth.login')} onPress={() => void submit()} loading={loading} />

          <Pressable onPress={() => router.push('/(auth)/register' as never)}>
            <Text style={[styles.link, { color: PALETTE.gold }]}>{t('auth.noAccount')}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 16 },
  logoWrap: { alignItems: 'center', marginBottom: 16, gap: 6 },
  brand: { fontFamily: 'Inter-Bold', fontSize: 28 },
  tagline: { fontFamily: 'Inter-Regular', fontSize: 14 },
  error: { fontFamily: 'Inter-Regular', fontSize: 13, textAlign: 'center' },
  link: { fontFamily: 'Inter-Medium', fontSize: 14, textAlign: 'center', marginTop: 8 },
});
