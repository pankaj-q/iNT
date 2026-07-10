export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Email is required';
  if (email.length > 254) return 'Email is too long';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Invalid email format';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  if (password.length > 128) return 'Password is too long';
  return null;
}

export function validateDisplayName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  if (trimmed.length > 50) return 'Display name must be 50 characters or less';
  if (/<[a-z][\s\S]*>/i.test(trimmed)) return 'Display name contains invalid characters';
  return null;
}

export function validateReviewText(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return 'Review text is required';
  if (trimmed.length > 1000) return 'Review must be 1000 characters or less';
  return null;
}

export function validateRating(rating: number): string | null {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return 'Rating must be between 1 and 5';
  return null;
}

export function validateSearchQuery(query: string): string | null {
  if (query.length > 100) return 'Search query is too long';
  return null;
}

export function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, '');
}
