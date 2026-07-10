-- Categories
INSERT INTO categories (id, name, icon, color) VALUES
  ('restaurant', 'Restaurants', 'fork.knife', '#FF6B6B'),
  ('cafe', 'Cafes', 'cup.and.saucer', '#D4A574'),
  ('grocery', 'Grocery', 'cart', '#51CF66'),
  ('pharmacy', 'Pharmacy', 'pill', '#339AF0'),
  ('electronics', 'Electronics', 'desktopcomputer', '#845EF7'),
  ('software', 'Software & IT', 'laptopcomputer', '#4DABF7'),
  ('fashion', 'Fashion', 'tshirt', '#F06595'),
  ('jewelry', 'Jewelers', 'sparkle', '#FAB005'),
  ('bakery', 'Bakeries', 'birthday.cake', '#FCC419'),
  ('fitness', 'Fitness', 'figure.walk', '#20C997'),
  ('salon', 'Salons', 'scissors', '#BE4BDB'),
  ('hardware', 'Hardware Store', 'wrench', '#FF922B'),
  ('carpenter', 'Carpentry', 'hammer', '#A68B6B'),
  ('blacksmith', 'Blacksmith', 'flame', '#E8590C'),
  ('bookstore', 'Bookstores', 'book', '#748FFC'),
  ('pet', 'Pet Stores', 'pawprint', '#E599F7'),
  ('plumbing', 'Plumbing', 'drop', '#15AABF'),
  ('electrician', 'Electricians', 'bolt', '#FFD43B'),
  ('automotive', 'Auto Repair', 'car', '#868E96'),
  ('tailor', 'Tailors', 'scissors', '#E599F7')
ON CONFLICT (id) DO NOTHING;

-- Shops (sample data)
INSERT INTO shops (id, name, category_id, rating, review_count, price_level, image_url, images, address, area, latitude, longitude, phone, website, hours, is_open, tags, description) VALUES
('1', 'The Green Bowl', 'restaurant', 4.8, 342, 2, 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400', ARRAY['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800'], '42 Green Street, Downtown', 'Downtown', 40.7128, -74.006, '+1 (212) 555-0101', 'https://thegreenbowl.com', '[{"day": "Mon-Fri", "open": "11:00 AM", "close": "10:00 PM"}, {"day": "Sat-Sun", "open": "10:00 AM", "close": "11:00 PM"}]', true, ARRAY['healthy', 'organic', 'salads', 'vegan-friendly'], 'Farm-to-table restaurant specializing in fresh, organic bowls and salads.'),
('2', 'Brew & Bean', 'cafe', 4.6, 218, 1, 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400', ARRAY['https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800'], '78 Brewery Lane, Arts District', 'Arts District', 40.715, -74.003, '+1 (212) 555-0102', 'https://brewandbean.com', '[{"day": "Mon-Fri", "open": "7:00 AM", "close": "8:00 PM"}, {"day": "Sat-Sun", "open": "8:00 AM", "close": "9:00 PM"}]', true, ARRAY['coffee', 'artisan', 'wifi', 'pastries'], 'Artisan coffee shop serving single-origin brews and freshly baked pastries.'),
('5', 'TechZone', 'electronics', 4.4, 423, 3, 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=400', ARRAY['https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=800', 'https://images.unsplash.com/photo-1550009158-9ebf2a88a0c9?w=800'], '320 Digital Drive, Tech Park', 'Tech Park', 40.722, -73.998, '+1 (212) 555-0105', 'https://techzone.com', '[{"day": "Mon-Sat", "open": "10:00 AM", "close": "8:00 PM"}, {"day": "Sun", "open": "11:00 AM", "close": "6:00 PM"}]', false, ARRAY['electronics', 'computers', 'smartphones', 'accessories'], 'Leading electronics retailer offering the latest gadgets and tech accessories.'),
('10', 'ToolBox Hardware', 'hardware', 4.5, 234, 2, 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400', ARRAY['https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800'], '77 Builder Road, West End', 'West End', 40.72, -74.02, '+1 (212) 555-0110', NULL, '[{"day": "Mon-Sat", "open": "7:00 AM", "close": "7:00 PM"}, {"day": "Sun", "open": "9:00 AM", "close": "3:00 PM"}]', true, ARRAY['hardware', 'tools', 'home-improvement', 'paint'], 'Neighborhood hardware store with everything from power tools to paint.'),
('11', 'Oak & Iron Carpentry', 'carpenter', 4.7, 112, 3, 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=400', ARRAY['https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=800'], '45 Timber Road, West End', 'West End', 40.721, -74.022, '+1 (212) 555-0301', 'https://oakandiron.com', '[{"day": "Mon-Fri", "open": "7:00 AM", "close": "5:00 PM"}, {"day": "Sat", "open": "8:00 AM", "close": "1:00 PM"}]', true, ARRAY['carpentry', 'custom-furniture', 'cabinets', 'woodworking'], 'Master carpenters specializing in custom furniture and woodworking.'),
('12', 'Anvil & Flame Forge', 'blacksmith', 4.8, 76, 3, 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400', ARRAY['https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800'], '12 Ironworks Street, Industrial District', 'Industrial District', 40.706, -74.018, '+1 (212) 555-0302', NULL, '[{"day": "Tue-Sat", "open": "8:00 AM", "close": "5:00 PM"}, {"day": "Sun-Mon", "open": "Closed", "close": "Closed"}]', true, ARRAY['blacksmith', 'metalworking', 'custom-gates', 'restoration'], 'Traditional blacksmith shop offering custom metalwork and wrought iron gates.'),
('19', 'Sparkling Gems Jewelers', 'jewelry', 4.7, 198, 4, 'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?w=400', ARRAY['https://images.unsplash.com/photo-1606761568499-6d2451b23c66?w=800'], '300 Diamond Ave, Midtown', 'Midtown', 40.7185, -74.0055, '+1 (212) 555-0401', 'https://sparklinggems.com', '[{"day": "Tue-Sat", "open": "10:00 AM", "close": "7:00 PM"}, {"day": "Sun-Mon", "open": "Closed", "close": "Closed"}]', true, ARRAY['jewelry', 'engagement-rings', 'watches', 'custom-design'], 'Premium jeweler offering exquisite engagement rings and luxury watches.'),
('23', 'QuickFix Plumbing', 'plumbing', 4.4, 256, 2, 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400', ARRAY['https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=800'], '88 Pipe Street, West End', 'West End', 40.719, -74.021, '+1 (212) 555-0501', NULL, '[{"day": "Mon-Fri", "open": "7:00 AM", "close": "6:00 PM"}, {"day": "Sat", "open": "8:00 AM", "close": "2:00 PM"}]', true, ARRAY['plumbing', 'repair', 'installation', 'emergency'], 'Reliable plumbing services for residential and commercial properties.'),
('24', 'BrightSpark Electric', 'electrician', 4.6, 189, 2, 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=400', ARRAY['https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=800'], '220 Current Court, Midtown', 'Midtown', 40.718, -74.01, '+1 (212) 555-0502', 'https://brightsparkelectric.com', '[{"day": "Mon-Fri", "open": "7:00 AM", "close": "7:00 PM"}, {"day": "Sat", "open": "8:00 AM", "close": "4:00 PM"}]', true, ARRAY['electrician', 'wiring', 'lighting', 'panel-upgrades'], 'Licensed electricians handling everything from minor repairs to full rewiring.')
ON CONFLICT (id) DO NOTHING;
