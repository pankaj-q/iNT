import { StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { ReviewSummary } from '@/types/shop';

import { StarRating } from './star-rating';

type Props = {
  summary: ReviewSummary;
};

export function ReviewSummaryCard({ summary }: Props) {
  const theme = useTheme();

  const bars: { rating: number; count: number; color: string }[] = [
    { rating: 5, count: summary.distribution[4], color: '#22C55E' },
    { rating: 4, count: summary.distribution[3], color: '#86EFAC' },
    { rating: 3, count: summary.distribution[2], color: '#FCD34D' },
    { rating: 2, count: summary.distribution[1], color: '#FCA5A5' },
    { rating: 1, count: summary.distribution[0], color: '#EF4444' },
  ];

  const maxCount = Math.max(...summary.distribution, 1);

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.topRow}>
        <View style={styles.scoreWrap}>
          <Text style={[styles.score, { color: theme.text }]}>
            {summary.avgRating.toFixed(1)}
          </Text>
          <StarRating rating={Math.round(summary.avgRating)} size={14} />
          <Text style={[styles.total, { color: theme.textSecondary }]}>
            {summary.totalReviews} review{summary.totalReviews !== 1 ? 's' : ''}
          </Text>
        </View>
        <View style={styles.barsWrap}>
          {bars.map((bar) => (
            <View key={bar.rating} style={styles.barRow}>
              <Text style={[styles.barLabel, { color: theme.textSecondary }]}>{bar.rating}</Text>
              <View style={[styles.barBg, { backgroundColor: theme.background }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${(bar.count / maxCount) * 100}%`,
                      backgroundColor: bar.color,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: Spacing.three,
  },
  topRow: {
    flexDirection: 'row',
    gap: Spacing.four,
  },
  scoreWrap: {
    alignItems: 'center',
    gap: 4,
    minWidth: 80,
  },
  score: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1,
  },
  total: {
    fontSize: 12,
    fontWeight: '500',
  },
  barsWrap: {
    flex: 1,
    gap: 3,
    justifyContent: 'center',
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  barLabel: {
    fontSize: 11,
    fontWeight: '600',
    width: 12,
    textAlign: 'center',
  },
  barBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
});
