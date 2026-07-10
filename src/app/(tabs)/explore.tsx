import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryGrid } from '@/components/category-grid';
import { ShopCard } from '@/components/shop-card';
import { CATEGORIES } from '@/constants/data/categories';
import { AREAS } from '@/constants/data/shops';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useFavorites } from '@/hooks/use-favorites';
import { useAreaShops, useShops } from '@/hooks/use-shops';
import { useTheme } from '@/hooks/use-theme';
import type { ShopCategory } from '@/types/shop';

export default function ExploreScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [selectedCategory, setSelectedCategory] = useState<ShopCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<TextInput>(null);

  const { shops: categoryShops } = useShops(
    selectedCategory ? { categoryId: selectedCategory.id, sortBy: 'rating', area: selectedArea ?? undefined } : undefined,
  );

  const { shops: areaShops } = useAreaShops(selectedArea);

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return AREAS.filter((a) => a.toLowerCase().includes(q)).slice(0, 6);
  }, [searchQuery]);

  const displayedShops = selectedArea ? areaShops : selectedCategory ? categoryShops : [];

  const handleCategorySelect = useCallback((cat: ShopCategory) => {
    setSelectedCategory(cat);
  }, []);

  const handleBack = useCallback(() => {
    setSelectedCategory(null);
    setSelectedArea(null);
    setSearchQuery('');
  }, []);

  const handleAreaSelect = useCallback((area: string) => {
    setSelectedArea(area);
    setSearchQuery(area);
    setShowSuggestions(false);
    searchRef.current?.blur();
    setSelectedCategory(null);
  }, []);

  const clearArea = useCallback(() => {
    setSelectedArea(null);
    setSearchQuery('');
    setSelectedCategory(null);
  }, []);

  const renderHeader = useCallback(
    () => (
      <View style={styles.header}>
        <View style={[styles.searchWrap, { backgroundColor: theme.backgroundElement }]}>
          <SymbolView
            tintColor={theme.textSecondary}
            name={{ ios: 'magnifyingglass', web: 'search', android: 'search' } as any}
            size={16}
          />
          <TextInput
            ref={searchRef}
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search area (e.g. Downtown, Midtown)"
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={(t) => { setSearchQuery(t); setShowSuggestions(true); }}
            onFocus={() => setShowSuggestions(true)}
            returnKeyType="search"
            autoCapitalize="words"
            onSubmitEditing={() => { if (suggestions.length > 0) handleAreaSelect(suggestions[0]); }}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => { setSearchQuery(''); setSelectedArea(null); setShowSuggestions(false); }}>
              <SymbolView
                tintColor={theme.textSecondary}
                name={{ ios: 'xmark.circle.fill', web: 'cancel', android: 'cancel' } as any}
                size={16}
              />
            </Pressable>
          )}
        </View>

        {showSuggestions && suggestions.length > 0 && !selectedArea && (
          <View style={[styles.suggestions, { backgroundColor: theme.backgroundElement }]}>
            {suggestions.map((area) => (
              <Pressable
                key={area}
                onPress={() => handleAreaSelect(area)}
                style={({ pressed }) => [styles.suggestionRow, pressed && { opacity: 0.6 }]}>
                <SymbolView
                  tintColor={theme.textSecondary}
                  name={{ ios: 'mappin', web: 'location_on', android: 'location_on' } as any}
                  size={14}
                />
                <Text style={[styles.suggestionText, { color: theme.text }]}>{area}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {selectedArea && (
          <View style={styles.areaBanner}>
            <View style={styles.areaBannerLeft}>
              <SymbolView
                tintColor="#208AEF"
                name={{ ios: 'mappin.and.ellipse', web: 'location_on', android: 'location_on' } as any}
                size={18}
              />
              <View>
                <Text style={[styles.areaTitle, { color: theme.text }]}>{selectedArea}</Text>
                <Text style={[styles.areaSubtitle, { color: theme.textSecondary }]}>
                  {areaShops.length} shop{areaShops.length !== 1 ? 's' : ''} found
                </Text>
              </View>
            </View>
            <Pressable onPress={clearArea} style={styles.clearBtn}>
              <Text style={[styles.clearBtnText, { color: '#208AEF' }]}>Clear</Text>
            </Pressable>
          </View>
        )}

        {selectedArea && !selectedCategory && (
          <View style={styles.chipRow}>
            {CATEGORIES.filter((c) => ['restaurant', 'cafe', 'grocery', 'salon', 'fashion', 'electronics'].includes(c.id)).map((cat) => (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCategory(cat)}
                style={({ pressed }) => [
                  styles.chip,
                  { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.7 : 1 },
                ]}>
                <Text style={[styles.chipText, { color: theme.text }]}>{cat.name}</Text>
              </Pressable>
            ))}
            <Pressable
              onPress={() => setSelectedCategory(null)}
              style={({ pressed }) => [
                styles.chip,
                { backgroundColor: selectedCategory ? theme.backgroundElement : 'transparent', opacity: pressed ? 0.7 : 1 },
              ]}>
              <Text style={[styles.chipText, { color: '#208AEF', fontWeight: '600' }]}>All</Text>
            </Pressable>
          </View>
        )}

        {selectedCategory && (
          <View style={styles.breadcrumb}>
            <Pressable onPress={selectedArea ? () => setSelectedCategory(null) : handleBack} hitSlop={8} style={styles.backBtn}>
              <SymbolView
                tintColor={theme.text}
                name={{ ios: 'chevron.left', web: 'chevron.left', android: 'arrow_back' } as any}
                size={18}
                weight="medium"
              />
            </Pressable>
            <View>
              <Text style={[styles.breadcrumbLabel, { color: theme.textSecondary }]}>
                {selectedArea ? selectedArea : 'Category'}
              </Text>
              <Text style={[styles.title, { color: theme.text }]}>{selectedCategory.name}</Text>
            </View>
          </View>
        )}

        {!selectedArea && !selectedCategory && (
          <>
            <Text style={[styles.title, { color: theme.text }]}>Explore</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Search an area or browse categories
            </Text>
            <View style={styles.gridWrapper}>
              <CategoryGrid categories={CATEGORIES} onSelect={handleCategorySelect} />
            </View>
          </>
        )}
      </View>
    ),
    [theme, suggestions, showSuggestions, selectedArea, selectedCategory, searchQuery, areaShops.length, handleCategorySelect, handleBack, handleAreaSelect, clearArea],
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={displayedShops}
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
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  suggestions: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
  },
  suggestionText: {
    fontSize: 15,
    fontWeight: '500',
  },
  areaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  areaBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  areaTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  areaSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  clearBtn: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
  },
  clearBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  breadcrumbLabel: {
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: Spacing.three,
  },
  gridWrapper: {
    marginTop: Spacing.two,
  },
});
