import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RatingStars } from '@/components/rating-stars';
import { ReviewCard } from '@/components/review-card';
import { ReviewForm } from '@/components/review-form';
import { ReviewSummaryCard } from '@/components/review-summary';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useFavorites } from '@/hooks/use-favorites';
import { useCreateReview, useHelpfulVote, useReviews } from '@/hooks/use-reviews';
import { useShop } from '@/hooks/use-shops';
import { useTheme } from '@/hooks/use-theme';

export default function ShopDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { shop } = useShop(id);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { user } = useAuth();
  const { reviews, summary, loading: reviewsLoading } = useReviews(id);
  const createReview = useCreateReview();
  const toggleHelpful = useHelpfulVote();
  const scrollRef = useRef<ScrollView>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [reviewFormVisible, setReviewFormVisible] = useState(false);

  const handleCall = useCallback(() => {
    if (shop?.phone) {
      Linking.openURL(`tel:${shop.phone}`);
    }
  }, [shop]);

  const handleDirections = useCallback(() => {
    if (shop) {
      const url = Platform.select({
        ios: `maps://app?daddr=${shop.latitude},${shop.longitude}`,
        android: `geo:${shop.latitude},${shop.longitude}?q=${shop.latitude},${shop.longitude}`,
        default: `https://maps.google.com/maps?daddr=${shop.latitude},${shop.longitude}`,
      });
      Linking.openURL(url);
    }
  }, [shop]);

  const handleWebsite = useCallback(() => {
    if (shop?.website) {
      Linking.openURL(shop.website);
    }
  }, [shop]);

  const handleSubmitReview = useCallback(
    async (rating: number, text: string) => {
      await createReview(id, rating, text);
    },
    [createReview, id],
  );

  const handleHelpful = useCallback(
    async (reviewId: string) => {
      await toggleHelpful(reviewId, false);
    },
    [toggleHelpful],
  );

  if (!shop) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorText, { color: theme.text }]}>Shop not found</Text>
      </View>
    );
  }

  const isFav = isFavorite(shop.id);
  const allImages = [shop.image, ...shop.images.filter((img) => img !== shop.image)];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.six }}
      >
        <View style={styles.imageSection}>
          <Image
            source={allImages[imageIndex]}
            style={styles.heroImage}
            contentFit="cover"
          />
          <View style={styles.imageDots}>
            {allImages.map((_, idx) => (
              <Pressable
                key={idx}
                onPress={() => setImageIndex(idx)}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      idx === imageIndex ? '#FFFFFF' : 'rgba(255,255,255,0.4)',
                  },
                ]}
              />
            ))}
          </View>

          <Pressable
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
            <SymbolView
              tintColor="#FFFFFF"
              name={{ ios: 'chevron.left', web: 'chevron.left', android: 'arrow_back' } as any}
              size={20}
              weight="bold"
            />
          </Pressable>

          <Pressable
            onPress={() => toggleFavorite(shop.id)}
            style={[styles.favBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
            <SymbolView
              tintColor={isFav ? '#FF6B6B' : '#FFFFFF'}
              name={{
                ios: isFav ? 'heart.fill' : 'heart',
                web: isFav ? 'heart.fill' : 'heart',
                android: isFav ? 'favorite' : 'favorite_border',
              } as any}
              size={20}
              weight="medium"
            />
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={styles.topRow}>
            <View style={styles.badgeRow}>
              <View style={[styles.badge, { backgroundColor: shop.category.color + '20' }]}>
                <SymbolView
                  tintColor={shop.category.color}
                  name={{
                    ios: shop.category.icon as any,
                    web: shop.category.icon as any,
                    android: shop.category.icon as any,
                  }}
                  size={12}
                />
                <Text style={[styles.badgeText, { color: shop.category.color }]}>
                  {shop.category.name}
                </Text>
              </View>
              {shop.isOpen ? (
                <View style={[styles.badge, { backgroundColor: '#51CF6620' }]}>
                  <View style={styles.greenDot} />
                  <Text style={[styles.badgeText, { color: '#51CF66' }]}>Open</Text>
                </View>
              ) : (
                <View style={[styles.badge, { backgroundColor: '#FF6B6B20' }]}>
                  <View style={[styles.greenDot, { backgroundColor: '#FF6B6B' }]} />
                  <Text style={[styles.badgeText, { color: '#FF6B6B' }]}>Closed</Text>
                </View>
              )}
            </View>
            <Text style={[styles.price, { color: theme.textSecondary }]}>
              {'$'.repeat(shop.priceLevel)}
            </Text>
          </View>

          <Text style={[styles.name, { color: theme.text }]}>{shop.name}</Text>

          <View style={styles.ratingRow}>
            <RatingStars rating={shop.rating} />
            <Text style={[styles.ratingText, { color: theme.textSecondary }]}>
              {shop.rating} ({shop.reviewCount} reviews)
            </Text>
          </View>

          <Text style={[styles.description, { color: theme.textSecondary }]}>
            {shop.description}
          </Text>

          <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />

          <View style={styles.infoSection}>
            <InfoRow
              icon="mappin"
              label="Address"
              value={shop.address}
              onPress={handleDirections}
            />
            <InfoRow icon="phone" label="Phone" value={shop.phone} onPress={handleCall} />
            {shop.website && (
              <InfoRow
                icon="globe"
                label="Website"
                value={shop.website.replace('https://', '')}
                onPress={handleWebsite}
              />
            )}
            <InfoRow
              icon="clock"
              label="Hours"
              value={`${shop.hours[0]?.day}: ${shop.hours[0]?.open} - ${shop.hours[0]?.close}`}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />

          <View style={styles.tagsSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Tags</Text>
            <View style={styles.tagsRow}>
              {shop.tags.map((tag) => (
                <View
                  key={tag}
                  style={[styles.tag, { backgroundColor: theme.backgroundElement }]}>
                  <Text style={[styles.tagText, { color: theme.textSecondary }]}>
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />

          <View style={styles.reviewsSection}>
            <View style={styles.reviewsHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Reviews</Text>
              {user && (
                <TouchableOpacity
                  onPress={() => setReviewFormVisible(true)}
                  activeOpacity={0.7}
                  style={styles.writeReviewBtn}>
                  <SymbolView
                    tintColor="#FFFFFF"
                    name={{ ios: 'square.and.pencil', web: 'edit', android: 'edit' } as any}
                    size={14}
                  />
                  <Text style={styles.writeReviewText}>Write</Text>
                </TouchableOpacity>
              )}
            </View>

            {reviews.length > 0 && <ReviewSummaryCard summary={summary} />}

            {reviewsLoading ? (
              <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Loading reviews...</Text>
            ) : reviews.length === 0 ? (
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                No reviews yet. Be the first!
              </Text>
            ) : (
              <View style={styles.reviewsList}>
                {reviews.map((review, idx) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    index={idx}
                    onHelpful={handleHelpful}
                  />
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: theme.background }]}>
        <Pressable style={styles.directionsBtn} onPress={handleDirections}>
          <SymbolView
            tintColor="#FFFFFF"
            name={{ ios: 'arrow.triangle.turn.up.right.diamond', web: 'arrow.triangle.turn.up.right.diamond', android: 'directions' } as any}
            size={18}
          />
          <Text style={styles.directionsText}>Get Directions</Text>
        </Pressable>
        <Pressable style={[styles.callBtn, { backgroundColor: theme.backgroundElement }]} onPress={handleCall}>
          <SymbolView
            tintColor={theme.text}
            name={{ ios: 'phone', web: 'phone', android: 'call' }}
            size={18}
          />
        </Pressable>
      </View>

      <ReviewForm
        visible={reviewFormVisible}
        onClose={() => setReviewFormVisible(false)}
        onSubmit={handleSubmitReview}
      />
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: string;
  label: string;
  value: string;
  onPress?: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.infoRow,
        pressed && onPress && { opacity: 0.6 },
      ]}>
      <View style={[styles.infoIconWrap, { backgroundColor: theme.backgroundElement }]}>
        <SymbolView
          tintColor={theme.text}
          name={{ ios: icon as any, web: icon as any, android: icon as any }}
          size={16}
        />
      </View>
      <View style={styles.infoTextWrap}>
        <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: theme.text }]}>{value}</Text>
      </View>
      {onPress && (
        <SymbolView
          tintColor={theme.textSecondary}
          name={{ ios: 'chevron.right', web: 'chevron_right', android: 'chevron_right' } as any}
          size={14}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 100,
  },
  imageSection: {
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: 320,
  },
  imageDots: {
    position: 'absolute',
    bottom: Spacing.three,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.one,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  backBtn: {
    position: 'absolute',
    top: 56,
    left: Spacing.three,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favBtn: {
    position: 'absolute',
    top: 56,
    right: Spacing.three,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: Spacing.four,
    gap: Spacing.three,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#51CF66',
  },
  price: {
    fontSize: 16,
    fontWeight: '600',
  },
  name: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '500',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  divider: {
    height: 1,
    marginVertical: Spacing.one,
  },
  infoSection: {
    gap: Spacing.three,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  infoIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoTextWrap: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 2,
  },
  tagsSection: {
    gap: Spacing.two,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
  },
  tag: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  reviewsSection: {
    gap: Spacing.three,
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  writeReviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#208AEF',
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: 10,
  },
  writeReviewText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    paddingVertical: Spacing.four,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    paddingVertical: Spacing.four,
  },
  reviewsList: {
    gap: Spacing.three,
  },
  bottomBar: {
    flexDirection: 'row',
    padding: Spacing.three,
    paddingBottom: Platform.OS === 'ios' ? Spacing.five : Spacing.three,
    gap: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(128,128,128,0.2)',
  },
  directionsBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#208AEF',
    paddingVertical: 14,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.two,
  },
  directionsText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  callBtn: {
    width: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
