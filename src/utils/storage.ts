const VIEWED_NOTIFICATIONS_KEY = 'campus_notifications_viewed';
const THEME_MODE_KEY = 'campus_notifications_theme';

export const getViewedNotifications = (): string[] => {
  if (typeof window === 'undefined') {
    return [];
  }

  const raw = window.localStorage.getItem(VIEWED_NOTIFICATIONS_KEY);
  return raw ? JSON.parse(raw) : [];
};

export const addViewedNotification = (id: string): void => {
  if (typeof window === 'undefined') {
    return;
  }

  const existing = getViewedNotifications();
  if (!existing.includes(id)) {
    window.localStorage.setItem(VIEWED_NOTIFICATIONS_KEY, JSON.stringify([...existing, id]));
  }
};

export const getStoredTheme = (): 'light' | 'dark' | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  const raw = window.localStorage.getItem(THEME_MODE_KEY);
  return raw === 'dark' || raw === 'light' ? raw : null;
};

export const setStoredTheme = (mode: 'light' | 'dark'): void => {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(THEME_MODE_KEY, mode);
};
