import { createClient } from '@supabase/supabase-js';

import { env, hasSupabase } from '@/constants/env';

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; email: string; display_name: string | null; avatar_url: string | null; created_at: string };
        Insert: { id: string; email: string; display_name?: string | null; avatar_url?: string | null };
        Update: { display_name?: string | null; avatar_url?: string | null };
        Relationships: [];
      };
      favorites: {
        Row: { id: string; user_id: string; shop_id: string; created_at: string };
        Insert: { user_id: string; shop_id: string };
        Update: Record<string, never>;
        Relationships: [];
      };
      shops: {
        Row: {
          id: string; name: string; category_id: string; rating: number;
          review_count: number; price_level: number; image_url: string;
          images: string[]; address: string; area: string;
          latitude: number; longitude: number; phone: string;
          website: string | null; hours: { day: string; open: string; close: string }[];
          is_open: boolean; tags: string[]; description: string; created_at: string;
        };
        Insert: Record<string, never>;
        Update: Record<string, never>;
        Relationships: [];
      };
      categories: {
        Row: { id: string; name: string; icon: string; color: string };
        Insert: Record<string, never>;
        Update: Record<string, never>;
        Relationships: [];
      };
      reviews: {
        Row: { id: string; user_id: string; shop_id: string; rating: number; text: string; images: string[]; created_at: string; updated_at: string | null };
        Insert: { user_id: string; shop_id: string; rating: number; text: string; images?: string[] };
        Update: { rating?: number; text?: string; images?: string[] };
        Relationships: [];
      };
      helpful_votes: {
        Row: { id: string; user_id: string; review_id: string; created_at: string };
        Insert: { user_id: string; review_id: string };
        Update: Record<string, never>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
    Functions: {
      nearby_shops: {
        Args: { user_lat: number; user_lon: number; max_dist_km?: number; cat_id?: string; search_query?: string };
        Returns: {
          id: string; name: string; category_id: string; rating: number;
          review_count: number; price_level: number; image_url: string;
          images: string[]; address: string; area: string;
          latitude: number; longitude: number; phone: string;
          website: string | null; hours: { day: string; open: string; close: string }[];
          is_open: boolean; tags: string[]; description: string; created_at: string;
        }[];
      };
      shop_review_summary: {
        Args: { target_shop_id: string };
        Returns: {
          avg_rating: number; total_reviews: number;
          rating_1: number; rating_2: number; rating_3: number; rating_4: number; rating_5: number;
        };
      };
    };
  };
};

let client: ReturnType<typeof createClient<Database>> | null = null;

export function getSupabase() {
  if (!client && hasSupabase) {
    try {
      client = createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
        auth: {
          persistSession: true,
          detectSessionInUrl: true,
        },
      });
    } catch {
      client = null;
    }
  }
  return client;
}

export const isSupabaseReady = hasSupabase;
