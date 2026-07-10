import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';

import { RatingStars } from '@/components/rating-stars';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Shop } from '@/types/shop';

type ShopCardProps = {
  shop: Shop;
  onPress: () => void;
  onFavorite?: () => void;
  isFavorite?: boolean;
  index?: number;
};

export function ShopCard({
  shop,
  onPress,
  onFavorite,
  isFavorite,
  index = 0,
}: ShopCardProps) {
  const theme = useTheme();

  return (
    <Animated.View entering={FadeInRight.delay(index * 80).springify()}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: theme.backgroundElement },
          pressed && styles.pressed,
        ]}>
        <Image source={shop.image} style={styles.image} contentFit="cover" />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{shop.category.name}</Text>
        </View>
        {shop.distance != null && (
          <View style={styles.distanceBadge}>
            <SymbolView
              tintColor="#FFFFFF"
              name={{ ios: 'location.fill', web: 'location.fill', android: 'location_on' } as any}
              size={10}
            />
            <Text style={styles.distanceText}>
              {shop.distance < 1
                ? `${Math.round(shop.distance * 1000)}m`
                : `${shop.distance.toFixed(1)}km`}
            </Text>
          </View>
        )}
        <View style={styles.body}>
          <View style={styles.header}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
              {shop.name}
            </Text>
            {onFavorite && (
              <Pressable onPress={onFavorite} hitSlop={8}>
                <SymbolView
                  tintColor={isFavorite ? '#FF6B6B' : theme.textSecondary}
                    name={{
                    ios: isFavorite ? 'heart.fill' : 'heart',
                    web: isFavorite ? 'heart.fill' : 'heart',
                    android: isFavorite ? 'favorite' : 'favorite_border',
                  } as any}
                  size={18}
                />
              </Pressable>
            )}
          </View>
          <View style={styles.row}>
            <RatingStars rating={shop.rating} />
            <Text style={[styles.ratingText, { color: theme.textSecondary }]}>
              {shop.rating} ({shop.reviewCount})
            </Text>
          </View>
          <View style={styles.row}>
            <SymbolView
              tintColor={theme.textSecondary}
              name={{ ios: 'mappin', web: 'mappin', android: 'pin_drop' } as any}
              size={12}
            />
            <Text
              style={[styles.address, { color: theme.textSecondary }]}
              numberOfLines={1}>
              {shop.address}
            </Text>
          </View>
          <View style={styles.tags}>
            {shop.tags.slice(0, 3).map((tag) => (
              <View
                key={tag}
                style={[styles.tag, { backgroundColor: theme.backgroundSelected }]}>
                <Text style={[styles.tagText, { color: theme.textSecondary }]}>
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  image: {
    width: '100%',
    height: 180,
  },
  badge: {
    position: 'absolute',
    top: Spacing.two,
    left: Spacing.two,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  distanceBadge: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.two,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distanceText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  body: {
    padding: Spacing.three,
    gap: Spacing.one,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
    marginRight: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '500',
  },
  address: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
    marginTop: Spacing.half,
  },
  tag: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
});
