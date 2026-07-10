import { SymbolView } from 'expo-symbols';
import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ShopCard } from '@/components/shop-card';
import { SHOPS } from '@/constants/data/shops';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useFavorites } from '@/hooks/use-favorites';
import { useTheme } from '@/hooks/use-theme';

export default function FavoritesScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { favoriteIds, toggleFavorite, isFavorite } = useFavorites();

  const favorites = useMemo(
    () => SHOPS.filter((s) => favoriteIds.has(s.id)),
    [favoriteIds],
  );

  const renderHeader = useCallback(
    () => (
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Favorites</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {favorites.length === 0
            ? 'Save your favorite shops'
            : `${favorites.length} saved shop${favorites.length !== 1 ? 's' : ''}`}
        </Text>
      </View>
    ),
    [theme, favorites.length],
  );

  const renderEmpty = useCallback(
    () => (
      <View style={styles.empty}>
        <SymbolView
          tintColor={theme.textSecondary}
          name={{ ios: 'heart.slash', web: 'heart.slash', android: 'favorite_border' } as any}
          size={56}
        />
        <Text style={[styles.emptyTitle, { color: theme.text }]}>
          No favorites yet
        </Text>
        <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
          Tap the heart icon on any shop to save it here
        </Text>
      </View>
    ),
    [theme],
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={favorites}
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
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: insets.top + Spacing.three,
            paddingBottom: insets.bottom + BottomTabInset + Spacing.six,
          },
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
  listContent: {
    paddingHorizontal: Spacing.three,
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  header: {
    marginBottom: Spacing.four,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing.six,
    gap: Spacing.three,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    paddingHorizontal: Spacing.four,
  },
});
