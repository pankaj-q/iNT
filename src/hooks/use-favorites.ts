import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import { getSupabase, isSupabaseReady } from '@/lib/supabase';
import { sanitizeError } from '@/lib/errors';
import { useAuth } from '@/hooks/use-auth';

const FAVORITES_KEY = '@int_favorites';

export function useFavorites() {
  const { session } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);

  // Load from AsyncStorage first (instant), then sync from Supabase if available
  useEffect(() => {
    AsyncStorage.getItem(FAVORITES_KEY).then((data) => {
      if (data) {
        setFavoriteIds(new Set(JSON.parse(data)));
      }
      setLoaded(true);
    });
  }, []);

  // Sync from Supabase when user logs in
  useEffect(() => {
    if (!isSupabaseReady || !session?.user) return;

    getSupabase()!
      .from('favorites')
      .select('shop_id')
      .then(({ data, error }) => {
        if (error) return;
        const ids = new Set(data!.map((f) => f.shop_id));
        setFavoriteIds(ids);
        AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify([...ids]));
      });
    }, [session?.user]);

  const persist = useCallback(async (ids: Set<string>) => {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify([...ids]));
  }, []);

  const toggleFavorite = useCallback(
    (id: string) => {
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        const adding = !next.has(id);

        if (adding) {
          next.add(id);
        } else {
          next.delete(id);
        }

        persist(next);

        // Sync to Supabase if available
        const sb = getSupabase();
        if (sb && session?.user) {
          if (adding) {
            sb.from('favorites').insert({ user_id: session.user.id, shop_id: id }).then(({ error }) => {
              if (error) console.warn('Failed to sync favorite to cloud:', sanitizeError(error));
            });
          } else {
            sb.from('favorites').delete().eq('user_id', session.user.id).eq('shop_id', id).then(({ error }) => {
              if (error) console.warn('Failed to remove favorite from cloud:', sanitizeError(error));
            });
          }
        }

        return next;
      });
    },
    [persist, session],
  );

  const isFavorite = useCallback((id: string) => favoriteIds.has(id), [favoriteIds]);

  return { favoriteIds, toggleFavorite, isFavorite, loaded };
}
