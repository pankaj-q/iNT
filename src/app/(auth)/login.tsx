import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { validateEmail, validatePassword } from '@/lib/validation';

export default function LoginScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    const emailErr = validateEmail(email);
    if (emailErr) { setError(emailErr); return; }
    const passErr = validatePassword(password);
    if (passErr) { setError(passErr); return; }
    setBusy(true);
    setError(null);
    const result = await signIn(email, password);
    if (result.error) {
      setError(result.error);
    } else {
      router.back();
    }
    setBusy(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <View style={styles.content}>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <SymbolView tintColor={theme.text} name={{ ios: 'xmark', web: 'xmark', android: 'close' } as any} size={20} weight="bold" />
        </Pressable>

        <Text style={[styles.title, { color: theme.text }]}>Welcome back</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Sign in to sync your favorites</Text>

        {error && <Text style={styles.error}>{error}</Text>}

        <TextInput
          style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
          placeholder="Email"
          placeholderTextColor={theme.textSecondary}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
          placeholder="Password"
          placeholderTextColor={theme.textSecondary}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Pressable
          onPress={handleLogin}
          disabled={busy}
          style={({ pressed }) => [styles.loginBtn, { opacity: busy ? 0.6 : pressed ? 0.8 : 1 }]}>
          <Text style={styles.loginBtnText}>{busy ? 'Signing in...' : 'Sign In'}</Text>
        </Pressable>

        <Pressable onPress={() => router.replace('/(auth)/register')}>
          <Text style={[styles.switchText, { color: theme.textSecondary }]}>
            Don&apos;t have an account? <Text style={{ color: '#208AEF', fontWeight: '600' }}>Sign Up</Text>
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: Spacing.four, gap: Spacing.three, justifyContent: 'center', maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  closeBtn: { position: 'absolute', top: Spacing.four, right: Spacing.four, width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 15, fontWeight: '500', marginTop: -Spacing.two },
  error: { color: '#FF6B6B', fontSize: 14, fontWeight: '500', textAlign: 'center' },
  input: { borderRadius: 14, paddingHorizontal: Spacing.three, paddingVertical: 16, fontSize: 16, fontWeight: '500' },
  loginBtn: { backgroundColor: '#208AEF', borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  loginBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  switchText: { fontSize: 14, fontWeight: '500', textAlign: 'center' },
});
