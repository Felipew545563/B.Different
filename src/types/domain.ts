/** Tipos de domínio da app (ESPECIFICACAO §5). */

export interface Author {
  id: string;
  name: string;
  bio: string | null;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
  isPremium: boolean;
}

export interface Quote {
  id: string;
  text: string;
  authorName: string | null;
  categorySlug: string | null;
  language: string;
  sourceUrl: string | null;
  sourceReference: string | null;
  isPremium: boolean;
  isFeatured: boolean;
}

export interface UserPreferences {
  language: string;
  theme: 'light' | 'dark' | 'system';
  interests: string[];
  onboardingDone: boolean;
}

export interface Reminder {
  id: string;
  timeLocal: string; // "HH:mm"
  daysOfWeek: number[]; // 0=domingo … 6=sábado
  categorySlug: string | null;
  enabled: boolean;
}
