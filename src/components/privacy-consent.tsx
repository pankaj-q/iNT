import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const CONSENT_KEY = '@int_privacy_consent';

export function PrivacyConsent() {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CONSENT_KEY).then((val) => {
      if (val !== 'granted') {
        setVisible(true);
      }
      setChecked(true);
    });
  }, []);

  const handleAccept = useCallback(async () => {
    await AsyncStorage.setItem(CONSENT_KEY, 'granted');
    setVisible(false);
  }, []);

  if (!checked || !visible) return null;

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
          <Text style={[styles.title, { color: theme.text }]}>Your Privacy</Text>
          <Text style={[styles.body, { color: theme.textSecondary }]}>
            iNearby Things uses your location to find nearby shops. Your location is never stored — it&apos;s used only for the search and discarded.
          </Text>
          <Text style={[styles.body, { color: theme.textSecondary }]}>
            When you create an account, your email and favorites are stored securely. You can delete your data anytime.
          </Text>
          <View style={styles.buttons}>
            <Pressable
              onPress={handleAccept}
              style={({ pressed }) => [styles.acceptBtn, { opacity: pressed ? 0.8 : 1 }]}>
              <Text style={styles.acceptText}>I Understand</Text>
            </Pressable>
          </View>
          <Text style={[styles.footnote, { color: theme.textSecondary }]}>
            By continuing, you agree to our privacy policy. No data is shared with third parties.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.four },
  card: { borderRadius: 20, padding: Spacing.four, maxWidth: 400, width: '100%', gap: Spacing.three },
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  body: { fontSize: 14, fontWeight: '500', lineHeight: 20 },
  buttons: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.one },
  acceptBtn: { flex: 1, backgroundColor: '#208AEF', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  acceptText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  footnote: { fontSize: 11, fontWeight: '400', textAlign: 'center' },
});
