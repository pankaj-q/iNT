-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS postgis;

-- Categories
CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories public read"
  ON categories FOR SELECT TO anon, authenticated USING (true);

-- Shops
CREATE TABLE shops (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id),
  rating REAL NOT NULL DEFAULT 0,
  review_count INTEGER NOT NULL DEFAULT 0,
  price_level INTEGER NOT NULL DEFAULT 1,
  image_url TEXT NOT NULL DEFAULT '',
  images TEXT[] NOT NULL DEFAULT '{}',
  address TEXT NOT NULL DEFAULT '',
  area TEXT NOT NULL DEFAULT '',
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  geom GEOMETRY(Point, 4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)) STORED,
  phone TEXT NOT NULL DEFAULT '',
  website TEXT,
  hours JSONB NOT NULL DEFAULT '[]',
  is_open BOOLEAN NOT NULL DEFAULT true,
  tags TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_shops_geom ON shops USING GIST (geom);
CREATE INDEX idx_shops_category ON shops (category_id);
CREATE INDEX idx_shops_area ON shops (area);
CREATE INDEX idx_shops_name ON shops USING GIN (name gin_trgm_ops);

ALTER TABLE shops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Shops public read"
  ON shops FOR SELECT TO anon, authenticated USING (true);

-- Profiles (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles public read"
  ON profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Profiles own update"
  ON profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Profiles own insert"
  ON profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- Favorites
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, shop_id)
);

CREATE INDEX idx_favorites_user ON favorites (user_id);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Favorites own all"
  ON favorites FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Function: nearby shops
CREATE OR REPLACE FUNCTION nearby_shops(
  user_lat REAL,
  user_lon REAL,
  max_dist_km REAL DEFAULT 10,
  cat_id TEXT DEFAULT NULL,
  search_query TEXT DEFAULT NULL
)
RETURNS SETOF shops
LANGUAGE SQL
STABLE
AS $$
  SELECT s.*
  FROM shops s
  WHERE
    ST_DWithin(s.geom, ST_SetSRID(ST_MakePoint(user_lon, user_lat), 4326)::geography, max_dist_km * 1000)
    AND (cat_id IS NULL OR s.category_id = cat_id)
    AND (
      search_query IS NULL
      OR s.name ILIKE '%' || search_query || '%'
      OR s.tags::text ILIKE '%' || search_query || '%'
      OR s.area ILIKE '%' || search_query || '%'
    )
  ORDER BY s.geom <-> ST_SetSRID(ST_MakePoint(user_lon, user_lat), 4326)
  LIMIT 50;
$$;

-- Trigger: auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO profiles (id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
