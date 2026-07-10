import Constants from 'expo-constants';

export const env = {
  supabaseUrl: Constants.expoConfig?.extra?.supabaseUrl as string ?? process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: Constants.expoConfig?.extra?.supabaseAnonKey as string ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  appName: Constants.expoConfig?.extra?.appName as string ?? process.env.EXPO_PUBLIC_APP_NAME ?? 'iNearby Things',
  privacyEmail: Constants.expoConfig?.extra?.privacyEmail as string ?? process.env.EXPO_PUBLIC_PRIVACY_EMAIL ?? '',
};

export const hasSupabase = !!(env.supabaseUrl && env.supabaseAnonKey && env.supabaseUrl.startsWith('http'));
