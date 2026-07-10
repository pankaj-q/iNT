const KNOWN_ERRORS: [RegExp, string][] = [
  [/Invalid login credentials/i, 'Invalid email or password'],
  [/Email not confirmed/i, 'Please confirm your email address'],
  [/User already registered/i, 'An account with this email already exists'],
  [/Password should be at least/i, 'Password is too short'],
  [/(duplicate key|unique constraint)/i, 'This record already exists'],
  [/(does not exist|relation .+ not found)/i, 'A database error occurred'],
  [/new row violates row-level security/i, 'You don\'t have permission to perform this action.'],
  [/JWS? (invalid|signature)/i, 'Session expired. Please sign in again.'],
  [/auth\/user-not-found/i, 'User not found'],
  [/network|fetch failed/i, 'Network error. Check your connection.'],
  [/timeout/i, 'Request timed out. Try again.'],
  [/rate limit/i, 'Too many requests. Please wait a moment.'],
];

export function sanitizeError(raw: unknown): string {
  const message = raw instanceof Error ? raw.message : String(raw ?? 'Unknown error');

  if (__DEV__) {
    console.warn('[Error]', message);
  }

  for (const [pattern, userMessage] of KNOWN_ERRORS) {
    if (pattern.test(message)) {
      return userMessage;
    }
  }

  return 'Something went wrong. Please try again.';
}
