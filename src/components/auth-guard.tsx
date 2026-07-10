import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';

type AuthGuardProps = {
  children: ReactNode;
  /** Fallback shown when not signed in instead of redirecting */
  fallback?: ReactNode;
};

export function AuthGuard({ children, fallback }: AuthGuardProps) {
  const theme = useTheme();
  const router = useRouter();
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user) return <>{children}</>;

  if (fallback) return <>{fallback}</>;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <SymbolView
        tintColor={theme.textSecondary}
        name={{ ios: 'person.crop.circle.badge.exclamationmark', web: 'person.crop.circle.badge.exclamationmark', android: 'person' } as any}
        size={48}
      />
      <Text style={[styles.title, { color: theme.text }]}>Sign in required</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Sign in to access this feature</Text>
      <Pressable
        onPress={() => router.push('/(auth)/login')}
        style={({ pressed }) => [styles.btn, { opacity: pressed ? 0.8 : 1 }]}>
        <Text style={styles.btnText}>Sign In</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.four, gap: Spacing.two },
  title: { fontSize: 18, fontWeight: '700' },
  subtitle: { fontSize: 14, fontWeight: '500' },
  btn: { backgroundColor: '#208AEF', borderRadius: 12, paddingVertical: 12, paddingHorizontal: Spacing.five, marginTop: Spacing.two },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
