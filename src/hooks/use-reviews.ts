import { startTransition, useCallback, useEffect, useState } from 'react';

import { MOCK_REVIEWS } from '@/constants/data/reviews';
import { sanitizeError } from '@/lib/errors';
import { getSupabase, isSupabaseReady } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';
import type { Review, ReviewSummary } from '@/types/shop';

function computeSummary(reviews: Review[]): ReviewSummary {
  const total = reviews.length;
  if (total === 0) return { avgRating: 0, totalReviews: 0, distribution: [0, 0, 0, 0, 0] };
  const dist: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  let sum = 0;
  for (const r of reviews) {
    dist[r.rating - 1]++;
    sum += r.rating;
  }
  return { avgRating: sum / total, totalReviews: total, distribution: dist };
}

function mapReview(row: any, userId?: string): Review {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.profiles?.display_name ?? row.user_id?.slice(0, 8) ?? 'Anonymous',
    userAvatar: row.profiles?.avatar_url,
    shopId: row.shop_id,
    rating: row.rating,
    text: row.text,
    images: row.images ?? [],
    createdAt: row.created_at,
    helpfulCount: row.helpful_votes?.length ?? row.helpful_count ?? 0,
    isHelpful: userId ? (row.helpful_votes ?? []).some((v: any) => v.user_id === userId) : false,
  };
}

export function useReviews(shopId: string) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState<ReviewSummary>({ avgRating: 0, totalReviews: 0, distribution: [0, 0, 0, 0, 0] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseReady || !getSupabase()) {
      startTransition(() => {
        const mock = MOCK_REVIEWS.filter((r) => r.shopId === shopId);
        setReviews(mock);
        setSummary(computeSummary(mock));
        setLoading(false);
      });
      return;
    }

    getSupabase()!
      .from('reviews')
      .select('*, profiles(display_name, avatar_url), helpful_votes(user_id)')
      .eq('shop_id', shopId)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          const mock = MOCK_REVIEWS.filter((r) => r.shopId === shopId);
          setReviews(mock);
          setSummary(computeSummary(mock));
        } else {
          const mapped = (data ?? []).map((r) => mapReview(r, user?.id));
          setReviews(mapped);
          setSummary(computeSummary(mapped));
        }
        setLoading(false);
      });
  }, [shopId, user?.id]);

  return { reviews, summary, loading };
}

export function useCreateReview() {
  const { user } = useAuth();

  return useCallback(
    async (shopId: string, rating: number, text: string) => {
      const sb = getSupabase();
      if (!sb) {
        return;
      }
      const { error } = await sb.from('reviews').insert({
        user_id: user!.id,
        shop_id: shopId,
        rating,
        text,
      });
      if (error) throw new Error(sanitizeError(error));
    },
    [user],
  );
}

export function useHelpfulVote() {
  const { user } = useAuth();

  return useCallback(
    async (reviewId: string, isHelpful: boolean) => {
      const sb = getSupabase();
      if (!sb || !user) return;

      if (isHelpful) {
        await sb
          .from('helpful_votes')
          .delete()
          .eq('user_id', user.id)
          .eq('review_id', reviewId);
      } else {
        await sb
          .from('helpful_votes')
          .insert({ user_id: user.id, review_id: reviewId });
      }
    },
    [user],
  );
}
