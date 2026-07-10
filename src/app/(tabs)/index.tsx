import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryChip } from '@/components/category-chip';
import { SearchBar } from '@/components/search-bar';
import { ShopCard } from '@/components/shop-card';
import { CATEGORIES } from '@/constants/data/categories';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useFavorites } from '@/hooks/use-favorites';
import { useLocation } from '@/hooks/use-location';
import { useNearbyShops, useShops } from '@/hooks/use-shops';
import { useTheme } from '@/hooks/use-theme';
import { useThemePreference } from '@/hooks/use-theme-preference';

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { location } = useLocation();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isDark, toggleTheme } = useThemePreference();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { shops: nearbyShops } = useNearbyShops(
    location?.coords.latitude,
    location?.coords.longitude,
  );

  const { shops: searchedShops } = useShops(
    useMemo(
      () => ({
        query,
        categoryId: selectedCategory ?? undefined,
        sortBy: 'rating' as const,
      }),
      [query, selectedCategory],
    ),
  );

  const handleCategoryPress = useCallback((id: string) => {
    setSelectedCategory((prev) => (prev === id ? null : id));
    setQuery('');
  }, []);

  const displayShops = query || selectedCategory ? searchedShops : nearbyShops;

  const renderEmpty = useCallback(
    () => (
      <View style={styles.empty}>
        <SymbolView
          tintColor={theme.textSecondary}
          name={{ ios: 'magnifyingglass', web: 'magnifyingglass', android: 'search' } as any}
          size={48}
        />
        <Text style={[styles.emptyTitle, { color: theme.text }]}>No shops found</Text>
        <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
          Try a different search or category
        </Text>
      </View>
    ),
    [theme],
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.fixedTop, { paddingTop: insets.top + Spacing.two }]}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: theme.textSecondary }]}>Discover</Text>
            <Text style={[styles.title, { color: theme.text }]}>
              {query || selectedCategory ? 'Results' : 'Nearby Shops'}
            </Text>
          </View>
          <Pressable onPress={toggleTheme} hitSlop={8} style={styles.themeToggle}>
            <SymbolView
              tintColor={theme.text}
              name={isDark
                ? { ios: 'sun.max', web: 'sun.max', android: 'light_mode' } as any
                : { ios: 'moon', web: 'moon', android: 'dark_mode' } as any
              }
              size={22}
            />
          </Pressable>
        </View>

        <SearchBar value={query} onChangeText={setQuery} />

        <FlatList
          data={CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContainer}
          renderItem={({ item, index }) => (
            <CategoryChip
              name={item.name}
              icon={item.icon}
              color={item.color}
              selected={selectedCategory === item.id}
              onPress={() => handleCategoryPress(item.id)}
              index={index}
            />
          )}
          keyExtractor={(item) => item.id}
        />
      </View>

      <FlatList
        data={displayShops}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ShopCard
            shop={item}
            index={index}
            isFavorite={isFavorite(item.id)}
            onFavorite={() => toggleFavorite(item.id)}
            onPress={() => router.push(`/shop/${item.id}` as any)}
          />
        )}
        ListEmptyComponent={query || selectedCategory ? renderEmpty : null}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + BottomTabInset + Spacing.three },
        ]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.three }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  fixedTop: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingBottom: Spacing.one,
  },
  listContent: {
    paddingHorizontal: Spacing.three,
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 15,
    fontWeight: '500',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  themeToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipsContainer: {
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing.six,
    gap: Spacing.two,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
});
