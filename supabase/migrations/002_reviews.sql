-- Reviews
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  text TEXT NOT NULL,
  images TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX idx_reviews_shop ON reviews (shop_id);
CREATE INDEX idx_reviews_user ON reviews (user_id);
CREATE INDEX idx_reviews_created ON reviews (shop_id, created_at DESC);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reviews public read"
  ON reviews FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Reviews own insert"
  ON reviews FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Reviews own update"
  ON reviews FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Reviews own delete"
  ON reviews FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Helpful votes
CREATE TABLE helpful_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, review_id)
);

CREATE INDEX idx_helpful_votes_review ON helpful_votes (review_id);

ALTER TABLE helpful_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Helpful votes public read"
  ON helpful_votes FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Helpful votes own all"
  ON helpful_votes FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Trigger: update shop rating on review insert/update/delete
CREATE OR REPLACE FUNCTION update_shop_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE shops
    SET rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 1) FROM reviews WHERE shop_id = OLD.shop_id), 0),
        review_count = (SELECT COUNT(*) FROM reviews WHERE shop_id = OLD.shop_id)
    WHERE id = OLD.shop_id;
    RETURN OLD;
  ELSE
    UPDATE shops
    SET rating = (SELECT ROUND(AVG(rating)::numeric, 1) FROM reviews WHERE shop_id = NEW.shop_id),
        review_count = (SELECT COUNT(*) FROM reviews WHERE shop_id = NEW.shop_id)
    WHERE id = NEW.shop_id;
    RETURN NEW;
  END IF;
END;
$$;

CREATE OR REPLACE TRIGGER on_review_insert
  AFTER INSERT ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_shop_rating();

CREATE OR REPLACE TRIGGER on_review_update
  AFTER UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_shop_rating();

CREATE OR REPLACE TRIGGER on_review_delete
  AFTER DELETE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_shop_rating();

-- Function: shop review summary
CREATE OR REPLACE FUNCTION shop_review_summary(target_shop_id TEXT)
RETURNS TABLE (
  avg_rating REAL,
  total_reviews BIGINT,
  rating_1 BIGINT,
  rating_2 BIGINT,
  rating_3 BIGINT,
  rating_4 BIGINT,
  rating_5 BIGINT
)
LANGUAGE SQL
STABLE
AS $$
  SELECT
    ROUND(AVG(rating)::numeric, 1)::REAL,
    COUNT(*),
    COUNT(*) FILTER (WHERE rating = 1),
    COUNT(*) FILTER (WHERE rating = 2),
    COUNT(*) FILTER (WHERE rating = 3),
    COUNT(*) FILTER (WHERE rating = 4),
    COUNT(*) FILTER (WHERE rating = 5)
  FROM reviews
  WHERE shop_id = target_shop_id;
$$;
