import { startTransition, useEffect, useState } from 'react';

import { categoryPriority } from '@/constants/data/categories';
import { SHOPS } from '@/constants/data/shops';
import { sanitizeError } from '@/lib/errors';
import { getSupabase, isSupabaseReady } from '@/lib/supabase';
import type { SearchFilters, Shop } from '@/types/shop';

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function mapRowToShop(row: any): Shop {
  return {
    id: row.id,
    name: row.name,
    category: row.category_id ? { id: row.category_id, name: '', icon: '', color: '#888' } : { id: '', name: '', icon: '', color: '#888' },
    rating: row.rating,
    reviewCount: row.review_count,
    priceLevel: row.price_level as 1 | 2 | 3 | 4,
    image: row.image_url,
    images: row.images ?? [],
    address: row.address,
    area: row.area,
    latitude: row.latitude,
    longitude: row.longitude,
    phone: row.phone,
    website: row.website,
    hours: row.hours ?? [],
    isOpen: row.is_open,
    tags: row.tags ?? [],
    description: row.description,
  };
}

function filterMockShops(shops: Shop[], filters?: SearchFilters) {
  let result = [...shops];

  if (filters?.query) {
    const q = filters.query.toLowerCase();
    result = result.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.tags.some((t) => t.includes(q)) ||
        s.area.toLowerCase().includes(q) ||
        s.category.name.toLowerCase().includes(q),
    );
  }

  if (filters?.categoryId) {
    result = result.filter((s) => s.category.id === filters.categoryId);
  }

  if (filters?.area) {
    result = result.filter((s) => s.area.toLowerCase() === filters.area!.toLowerCase());
  }

  if (filters?.sortBy === 'rating') {
    result.sort((a, b) => b.rating - a.rating);
  } else if (filters?.sortBy === 'name') {
    result.sort((a, b) => a.name.localeCompare(b.name));
  }

  return result;
}

export function useShops(filters?: SearchFilters) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSupabaseReady) {
      startTransition(() => setShops(filterMockShops(SHOPS, filters)));
      return;
    }

    startTransition(() => setLoading(true));

    const params: any = {};
    if (filters?.query) params.search_query = filters.query;
    if (filters?.categoryId) params.cat_id = filters.categoryId;

    getSupabase()!
      .from('shops')
      .select('*, categories(name, icon, color)')
      .order(filters?.sortBy === 'rating' ? 'rating' : 'name', { ascending: filters?.sortBy !== 'rating' })
      .then(({ data, error }) => {
        if (error) {
          console.warn('Supabase query failed, falling back to mock:', sanitizeError(error));
          setShops(filterMockShops(SHOPS, filters));
        } else {
          setShops((data ?? []).map(mapRowToShop));
        }
        setLoading(false);
      });
  }, [filters, filters?.query, filters?.categoryId, filters?.area, filters?.sortBy]);

  return { shops, loading, allShops: shops };
}

export function useNearbyShops(userLat?: number, userLon?: number) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSupabaseReady) {
      startTransition(() => {
        const mock = SHOPS.map((s) => ({
          ...s,
          distance: userLat != null && userLon != null ? getDistance(userLat, userLon, s.latitude, s.longitude) : undefined,
        })).sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
        setShops(mock);
      });
      return;
    }

    if (userLat == null || userLon == null) return;
    startTransition(() => setLoading(true));

    getSupabase()!
      .rpc('nearby_shops', { user_lat: userLat, user_lon: userLon, max_dist_km: 10 })
      .then(({ data, error }) => {
        if (error) {
          console.warn('nearby_shops RPC failed, falling back:', sanitizeError(error));
          const mock = SHOPS.map((s) => ({
            ...s,
            distance: getDistance(userLat, userLon, s.latitude, s.longitude),
          })).sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
          setShops(mock);
        } else {
          const mapped = (data ?? []).map(mapRowToShop);
          setShops(mapped);
        }
        setLoading(false);
      });
  }, [userLat, userLon]);

  return { shops, loading };
}

export function useAreaShops(area: string | null) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!area) {
      startTransition(() => {
        setShops([]);
        setLoading(false);
      });
      return;
    }

    startTransition(() => setLoading(true));

    if (!isSupabaseReady) {
      startTransition(() => {
        const filtered = SHOPS
          .filter((s) => s.area.toLowerCase() === area.toLowerCase())
          .sort((a, b) => {
            const pa = categoryPriority(a.category.id);
            const pb = categoryPriority(b.category.id);
            if (pa !== pb) return pb - pa;
            return b.rating - a.rating;
          });
        setShops(filtered);
        setLoading(false);
      });
      return;
    }

    getSupabase()!
      .from('shops')
      .select('*, categories(name, icon, color)')
      .eq('area', area)
      .then(({ data, error }) => {
        if (error) {
          const filtered = SHOPS
            .filter((s) => s.area.toLowerCase() === area.toLowerCase())
            .sort((a, b) => {
              const pa = categoryPriority(a.category.id);
              const pb = categoryPriority(b.category.id);
              if (pa !== pb) return pb - pa;
              return b.rating - a.rating;
            });
          setShops(filtered);
        } else {
          const mapped = (data ?? []).map(mapRowToShop);
          mapped.sort((a, b) => {
            const pa = categoryPriority(a.category.id);
            const pb = categoryPriority(b.category.id);
            if (pa !== pb) return pb - pa;
            return b.rating - a.rating;
          });
          setShops(mapped);
        }
        setLoading(false);
      });
  }, [area]);

  return { shops, loading };
}

export function useShop(id: string) {
  const [shop, setShop] = useState<Shop | undefined>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSupabaseReady) {
      startTransition(() => setShop(SHOPS.find((s) => s.id === id)));
      return;
    }

    startTransition(() => setLoading(true));
    getSupabase()!
      .from('shops')
      .select('*, categories(name, icon, color)')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (error) {
          setShop(SHOPS.find((s) => s.id === id));
        } else {
          setShop(data ? mapRowToShop(data) : undefined);
        }
        setLoading(false);
      });
  }, [id]);

  return { shop, loading };
}
