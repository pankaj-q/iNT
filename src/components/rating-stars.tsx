import { View, StyleSheet } from 'react-native';

type RatingStarsProps = {
  rating: number;
  size?: number;
  color?: string;
};

export function RatingStars({ rating, size = 14, color = '#FCC419' }: RatingStarsProps) {
  const full = Math.floor(rating);
  const partial = rating - full;
  const stars = [];

  for (let i = 0; i < 5; i++) {
    const fill = i < full ? 1 : i === full ? partial : 0;
    stars.push(
      <View key={i} style={[styles.star, { width: size, height: size }]}>
        <View
          style={[
            styles.starFill,
            {
              width: `${fill * 100}%`,
              backgroundColor: color,
            },
          ]}
        />
        <View
          style={[
            styles.starEmpty,
            {
              width: `${(1 - fill) * 100}%`,
            },
          ]}
        />
      </View>,
    );
  }

  return <View style={styles.container}>{stars}</View>;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 2,
  },
  star: {
    borderRadius: 2,
    overflow: 'hidden',
    backgroundColor: '#E0E0E0',
  },
  starFill: {
    height: '100%',
    position: 'absolute',
    left: 0,
    top: 0,
  },
  starEmpty: {
    height: '100%',
    position: 'absolute',
    right: 0,
    top: 0,
    backgroundColor: '#E0E0E0',
  },
});
