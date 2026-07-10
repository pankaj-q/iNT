# iNearby Things (iNT)

Local shop finder — discover nearby shops, read reviews, save favorites, and explore by area.

Built with [Expo](https://expo.dev) SDK 57 + [Supabase](https://supabase.com).

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables and fill in your Supabase credentials
cp .env.example .env

# 3. Start the app
npx expo start
```

The app runs immediately with mock data. To connect your own Supabase project, see [Supabase Setup](#supabase-setup).

## Features

- **Home** — browse by category, see nearby shops
- **Explore** — search by area, filter by category with priority ordering
- **Favorites** — save shops, sync across devices when signed in
- **Map** — view all shops on an interactive map
- **Reviews** — read and write reviews with star ratings, image galleries, and helpful votes
- **Auth** — email/password sign in via Supabase Auth

## Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **Project Settings → API** and copy the **Project URL** and **anon public key**
3. Add them to your `.env` file:

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
   ```

4. Open the **SQL Editor** in Supabase dashboard and run these files in order:
   - `supabase/migrations/001_init.sql` — tables, RLS, PostGIS
   - `supabase/migrations/002_reviews.sql` — reviews system
   - `supabase/seed.sql` — sample categories and shops

5. The app connects automatically. No code changes needed.

## Scripts

| Command | Description |
|---|---|
| `npm start` | Start Expo dev server |
| `npm run ios` | Start in iOS simulator |
| `npm run android` | Start in Android emulator |
| `npm run web` | Start in web browser |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript check |

## Deployment

### Web

```bash
npx eas build --platform web
npx eas deploy
```

### Mobile

```bash
npx eas build --platform ios --profile production
npx eas build --platform android --profile production
```

Requires Apple Developer account ($99/yr) for iOS and Google Play account ($25 one-time) for Android.

Set environment secrets with:

```bash
npx eas env:set EXPO_PUBLIC_SUPABASE_URL
npx eas env:set EXPO_PUBLIC_SUPABASE_ANON_KEY
npx eas env:set EXPO_PUBLIC_APP_NAME
npx eas env:set EXPO_PUBLIC_PRIVACY_EMAIL
```

## Tech Stack

- **Framework**: Expo SDK 57 (React Native 0.86)
- **Navigation**: expo-router (file-based routing)
- **Backend**: Supabase (PostgreSQL + Auth + RLS)
- **Maps**: react-native-maps (Apple Maps / Google Maps)
- **Auth**: Supabase Auth with expo-secure-store
- **Animations**: react-native-reanimated
- **Language**: TypeScript

## Project Structure

```
src/
├── app/              # Routes (file-based)
│   ├── (auth)/       # Login + Register screens
│   ├── (tabs)/       # Home, Explore, Favorites, Map
│   └── shop/         # Shop detail screen
├── components/       # Shared UI components
├── constants/        # Data, env, theme
├── hooks/            # Custom hooks (shops, auth, reviews, etc.)
├── lib/              # Utilities (supabase client, validation, errors)
└── types/            # TypeScript types
supabase/
├── migrations/       # SQL migration files
└── seed.sql          # Sample data
```

## License

MIT
