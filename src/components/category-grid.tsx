import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { ShopCategory } from '@/types/shop';

type CategoryGridProps = {
  categories: ShopCategory[];
  onSelect: (category: ShopCategory) => void;
};

export function CategoryGrid({ categories, onSelect }: CategoryGridProps) {
  const theme = useTheme();

  return (
    <View style={styles.grid}>
      {categories.map((cat, index) => (
        <Animated.View
          key={cat.id}
          entering={FadeInUp.delay(index * 50).springify()}
          style={styles.itemWrapper}>
          <Pressable
            onPress={() => onSelect(cat)}
            style={({ pressed }) => [
              styles.item,
              { backgroundColor: theme.backgroundElement },
              pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] },
            ]}>
            <View style={[styles.iconWrap, { backgroundColor: cat.color + '20' }]}>
              <SymbolView
                tintColor={cat.color}
                name={{
                  ios: cat.icon as any,
                  web: cat.icon as any,
                  android: cat.icon as any,
                }}
                size={24}
                weight="medium"
              />
            </View>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
              {cat.name}
            </Text>
          </Pressable>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  itemWrapper: {
    width: '47%',
    flexGrow: 1,
  },
  item: {
    borderRadius: 16,
    padding: Spacing.three,
    alignItems: 'center',
    gap: Spacing.two,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
