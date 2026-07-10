import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CategoryChipProps = {
  name: string;
  icon: string;
  color: string;
  selected?: boolean;
  onPress: () => void;
  index?: number;
};

export function CategoryChip({
  name,
  icon,
  color,
  selected,
  onPress,
  index = 0,
}: CategoryChipProps) {
  const theme = useTheme();

  return (
    <Animated.View entering={FadeInUp.delay(index * 40).springify()}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.chip,
          {
            backgroundColor: selected ? color : theme.backgroundElement,
            borderColor: selected ? color : 'transparent',
          },
          pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] },
        ]}>
        <SymbolView
          tintColor={selected ? '#FFFFFF' : color}
          name={{
            ios: icon as any,
            web: icon as any,
            android: icon as any,
          }}
          size={14}
          weight="medium"
        />
        <Text
          style={[
            styles.label,
            { color: selected ? '#FFFFFF' : theme.text },
          ]}
          numberOfLines={1}>
          {name}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 20,
    gap: Spacing.one,
    borderWidth: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
