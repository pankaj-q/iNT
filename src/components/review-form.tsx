import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { validateRating, validateReviewText } from '@/lib/validation';

import { StarRating } from './star-rating';

type ReviewFormProps = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (rating: number, text: string) => Promise<void>;
};

export function ReviewForm({ visible, onClose, onSubmit }: ReviewFormProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const ratingErr = validateRating(rating);
    if (ratingErr) { setError(ratingErr); return; }
    const textErr = validateReviewText(text);
    if (textErr) { setError(textErr); return; }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(rating, text);
      setRating(0);
      setText('');
      onClose();
    } catch {
      setError('Failed to submit review. Try again.');
    }
    setBusy(false);
  };

  const handleClose = () => {
    setRating(0);
    setText('');
    setError(null);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={handleClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.background,
              paddingBottom: insets.bottom + Spacing.four,
            },
          ]}>
          <View style={styles.handle}>
            <View style={[styles.handleBar, { backgroundColor: theme.textSecondary + '40' }]} />
          </View>

          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>Write a Review</Text>
            <Pressable onPress={handleClose} hitSlop={8}>
              <SymbolView
                tintColor={theme.textSecondary}
                name={{ ios: 'xmark', web: 'xmark', android: 'close' } as any}
                size={20}
              />
            </Pressable>
          </View>

          <View style={styles.content}>
            <Text style={[styles.label, { color: theme.text }]}>Your Rating</Text>
            <StarRating rating={rating} size={32} interactive onChange={setRating} />

            <Text style={[styles.label, { color: theme.text, marginTop: Spacing.three }]}>
              Your Review
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
              placeholder="Share your experience..."
              placeholderTextColor={theme.textSecondary}
              value={text}
              onChangeText={setText}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            {error && <Text style={styles.error}>{error}</Text>}

            <Pressable
              onPress={handleSubmit}
              disabled={busy}
              style={({ pressed }) => [
                styles.submitBtn,
                { opacity: busy ? 0.6 : pressed ? 0.8 : 1 },
              ]}>
              <Text style={styles.submitText}>
                {busy ? 'Submitting...' : 'Submit Review'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  handle: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
  input: {
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 15,
    fontWeight: '400',
    minHeight: 100,
  },
  error: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  submitBtn: {
    backgroundColor: '#208AEF',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
