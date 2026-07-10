import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { env } from '@/constants/env';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function PrivacyScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.three }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <SymbolView
            tintColor={theme.text}
            name={{ ios: 'chevron.left', web: 'chevron_left', android: 'arrow_back' } as any}
            size={20}
            weight="bold"
          />
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]}>Privacy Policy</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.updated, { color: theme.textSecondary }]}>Last updated: July 2026</Text>

        <Section title="Data We Collect">
          <Bullet>Location — only when you grant permission and only while searching nearby shops. Never stored on our servers.</Bullet>
          <Bullet>Email — only if you create an account. Used for authentication and syncing your favorites.</Bullet>
          <Bullet>Favorites — stored in your account when signed in, and locally on your device when signed out.</Bullet>
        </Section>

        <Section title="How We Use Your Data">
          <Bullet>Location is used once to find nearby shops and discarded immediately. Not logged, tracked, or shared.</Bullet>
          <Bullet>Email is used only for account authentication and communication about your account.</Bullet>
          <Bullet>Favorites sync across your devices when you&apos;re signed in.</Bullet>
        </Section>

        <Section title="Data Storage">
          <Bullet>Your data is stored securely in Supabase (PostgreSQL with Row-Level Security).</Bullet>
          <Bullet>Each user can only access their own data — enforced at the database level.</Bullet>
          <Bullet>Auth tokens are encrypted using your device&apos;s secure storage (iOS Keychain / Android Keystore).</Bullet>
        </Section>

        <Section title="Third-Party Services">
          <Bullet>Supabase — database and authentication provider.</Bullet>
          <Bullet>Map tiles are provided by your device&apos;s native map provider (Apple Maps or Google Maps).</Bullet>
          <Bullet>We do not use analytics SDKs, ad networks, or tracking cookies.</Bullet>
        </Section>

        <Section title="Your Rights">
          <Bullet>You can delete your account and all associated data at any time.</Bullet>
          <Bullet>You can revoke location permission in your device settings.</Bullet>
          <Bullet>Contact us at {env.privacyEmail || 'privacy@example.com'} for data deletion requests.</Bullet>
        </Section>

        <Section title="Changes to This Policy">
          We may update this policy. Changes will be posted in the app. Continued use after changes constitutes acceptance.
        </Section>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={sectionStyles.wrapper}>
      <Text style={[sectionStyles.title, { color: theme.text }]}>{title}</Text>
      {children}
    </View>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.bulletRow}>
      <Text style={[styles.bullet, { color: theme.textSecondary }]}>•</Text>
      <Text style={[styles.bulletText, { color: theme.textSecondary }]}>{children}</Text>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.four,
    gap: Spacing.two,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: Spacing.one,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  updated: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: Spacing.four,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingLeft: Spacing.two,
  },
  bullet: {
    fontSize: 14,
    lineHeight: 20,
  },
  bulletText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
});
