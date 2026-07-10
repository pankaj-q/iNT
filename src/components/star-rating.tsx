import { useEffect, useMemo } from 'react';
import { Animated, Pressable, View, type ViewStyle } from 'react-native';

type StarRatingProps = {
  rating: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  style?: ViewStyle;
};

function Star({ filled, size, onPress, index }: { filled: boolean; size: number; onPress?: () => void; index: number }) {
  const scale = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      delay: index * 60,
      mass: 0.6,
      stiffness: 120,
      damping: 12,
      useNativeDriver: true,
    }).start();
  }, [index, scale]);

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.3, mass: 0.4, stiffness: 200, damping: 6, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, mass: 0.4, stiffness: 200, damping: 6, useNativeDriver: true }),
    ]).start();
    onPress?.();
  };

  return (
    <Pressable onPress={handlePress} disabled={!onPress}>
      <Animated.Text
        style={{
          fontSize: size,
          color: filled ? '#FFB800' : '#555',
          transform: [{ scale }],
        }}>
        ★
      </Animated.Text>
    </Pressable>
  );
}

export function StarRating({ rating, size = 16, interactive, onChange, style }: StarRatingProps) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <View style={[{ flexDirection: 'row', gap: 2, alignItems: 'center' }, style]}>
      {stars.map((i) => (
        <Star
          key={i}
          index={i}
          filled={i <= rating}
          size={size}
          onPress={interactive ? () => onChange?.(i) : undefined}
        />
      ))}
    </View>
  );
}
