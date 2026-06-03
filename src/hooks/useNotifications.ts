import { useEffect, useMemo, useState } from 'react';
import { Notification } from '@/types/notification';

export interface UseNotificationsParams {
  page: number;
  limit: number;
  notificationType: string;
  searchText: string;
}

interface UseNotificationsResult {
  notifications: Notification[];
  rawNotifications: Notification[];
  loading: boolean;
  error: string | null;
  totalPages: number;
  refresh: () => void;
}

const API_URL = process.env.NEXT_PUBLIC_NOTIFICATIONS_API_URL ?? 'http://4.224.186.213/evaluation-service/notifications';
const API_KEY = process.env.NEXT_PUBLIC_NOTIFICATIONS_API_KEY;

const normalizeNotifications = (payload: any[]): Notification[] => {
  return payload.map((item) => ({
    id: String(item.id ?? item._id ?? item.notification_id ?? item.ID ?? item.Id ?? item.notificationId ?? ''),
    type: item.notification_type ?? item.type ?? item.category ?? 'Event',
    message: String(item.message ?? item.text ?? item.body ?? ''),
    timestamp: String(item.timestamp ?? item.created_at ?? item.createdAt ?? item.date ?? new Date().toISOString()),
  }));
};

export const useNotifications = ({ page, limit, notificationType, searchText }: UseNotificationsParams): UseNotificationsResult => {
  const [rawNotifications, setRawNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(6);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));
    if (notificationType && notificationType !== 'All') {
      params.set('notification_type', notificationType);
    }

    fetch(`${API_URL}?${params.toString()}`, {
      headers: API_KEY
        ? {
            Authorization: `Bearer ${API_KEY}`,
          }
        : {},
    })
      .then(async (response) => {
        if (!response.ok) {
          const body = await response.text();
          throw new Error(body || `HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        const payload = Array.isArray(data)
          ? data
          : data.notifications ?? data.results ?? data.data ?? [];

        const notifications = normalizeNotifications(payload);
        setRawNotifications(notifications);

        const rawTotal = Number(data.total ?? data.totalRecords ?? data.total_count ?? data.count ?? 0);
        if (rawTotal > 0) {
          setTotalPages(Math.max(1, Math.ceil(rawTotal / limit)));
        } else {
          setTotalPages(6);
        }

        setLoading(false);
      })
      .catch((fetchError) => {
        if (cancelled) {
          return;
        }
        setError(String(fetchError.message ?? 'Unable to load notifications.'));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, limit, notificationType, refreshIndex]);

  const notifications = useMemo(() => {
    if (!searchText.trim()) {
      return rawNotifications;
    }

    const normalizedQuery = searchText.trim().toLowerCase();
    return rawNotifications.filter((notification) => notification.message.toLowerCase().includes(normalizedQuery));
  }, [rawNotifications, searchText]);

  return {
    notifications,
    rawNotifications,
    loading,
    error,
    totalPages,
    refresh: () => setRefreshIndex((value) => value + 1),
  };
};
