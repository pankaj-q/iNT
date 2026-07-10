import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo } from 'react';
import { Animated, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Review } from '@/types/shop';

import { StarRating } from './star-rating';

type ReviewCardProps = {
  review: Review;
  index: number;
  onHelpful?: (reviewId: string) => void;
};

export function ReviewCard({ review, index, onHelpful }: ReviewCardProps) {
  const theme = useTheme();
  const opacity = useMemo(() => new Animated.Value(0), []);
  const translateY = useMemo(() => new Animated.Value(30), []);

  useEffect(() => {
    Animated.spring(opacity, {
      toValue: 1,
      delay: index * 80,
      mass: 0.6,
      stiffness: 100,
      damping: 14,
      useNativeDriver: true,
    }).start();

    Animated.spring(translateY, {
      toValue: 0,
      delay: index * 80,
      mass: 0.6,
      stiffness: 100,
      damping: 14,
      useNativeDriver: true,
    }).start();
  }, [index, opacity, translateY]);

  const initials = review.userName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const timeAgo = getTimeAgo(review.createdAt);

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
          opacity,
          transform: [{ translateY }],
        },
      ]}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: theme.textSecondary + '30' }]}>
          <Text style={[styles.avatarText, { color: theme.text }]}>{initials}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.name, { color: theme.text }]}>{review.userName}</Text>
          <View style={styles.ratingRow}>
            <StarRating rating={review.rating} size={12} />
            <Text style={[styles.time, { color: theme.textSecondary }]}>{timeAgo}</Text>
          </View>
        </View>
      </View>

      <Text style={[styles.text, { color: theme.textSecondary }]}>{review.text}</Text>

      {review.images.length > 0 && (
        <ScrollableImages images={review.images} />
      )}

      <View style={styles.footer}>
        <TouchableOpacity
          onPress={() => onHelpful?.(review.id)}
          activeOpacity={0.6}
          style={[styles.helpfulBtn, review.isHelpful && { backgroundColor: '#208AEF20' }]}>
          <SymbolView
            tintColor={review.isHelpful ? '#208AEF' : theme.textSecondary}
            name={{ ios: review.isHelpful ? 'hand.thumbsup.fill' : 'hand.thumbsup', web: review.isHelpful ? 'thumb_up' : 'thumb_up_alt' } as any}
            size={14}
          />
          <Text
            style={[
              styles.helpfulText,
              { color: review.isHelpful ? '#208AEF' : theme.textSecondary },
            ]}>
            Helpful ({review.helpfulCount})
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

function ScrollableImages({ images }: { images: string[] }) {
  return (
    <View style={styles.imageRow}>
      {images.map((url, idx) => (
        <Pressable key={idx} style={styles.imageWrap}>
          <Image source={url} style={styles.reviewImage} contentFit="cover" />
        </Pressable>
      ))}
    </View>
  );
}

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  header: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  time: {
    fontSize: 11,
    fontWeight: '500',
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  imageRow: {
    flexDirection: 'row',
    gap: Spacing.one,
    flexWrap: 'wrap',
  },
  imageWrap: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  reviewImage: {
    width: 100,
    height: 80,
    borderRadius: 10,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  helpfulBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: Spacing.two,
    borderRadius: 8,
  },
  helpfulText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
