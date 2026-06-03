'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Box,
  Button,
  Container,
  Pagination,
  Paper,
  Stack,
  Snackbar,
  Alert,
  Typography,
} from '@mui/material';
import Navbar from '@/components/Navbar';
import FilterBar from '@/components/FilterBar';
import NotificationList from '@/components/NotificationList';
import Loading from '@/components/Loading';
import ErrorState from '@/components/ErrorState';
import { useNotifications } from '@/hooks/useNotifications';
import { addViewedNotification, getViewedNotifications } from '@/utils/storage';
import { Notification } from '@/types/notification';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

export default function HomePage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [notificationType, setNotificationType] = useState('All');
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [searchText, setSearchText] = useState('');
  const [viewedIds, setViewedIds] = useState<string[]>([]);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);

  const pageParam = Number(searchParams.get('page') ?? DEFAULT_PAGE);
  const page = Number.isNaN(pageParam) || pageParam < 1 ? DEFAULT_PAGE : pageParam;

  useEffect(() => {
    const storedViewed = getViewedNotifications();
    setViewedIds(storedViewed);
  }, []);

  useEffect(() => {
    const queryType = searchParams.get('notification_type') ?? 'All';
    const queryLimit = Number(searchParams.get('limit') ?? DEFAULT_LIMIT);
    setNotificationType(queryType);
    setLimit(Number.isNaN(queryLimit) || queryLimit < 1 ? DEFAULT_LIMIT : queryLimit);
  }, [searchParams]);

  const { notifications, loading, error, totalPages, refresh } = useNotifications({
    page,
    limit,
    notificationType,
    searchText,
  });

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !viewedIds.includes(notification.id)).length,
    [notifications, viewedIds],
  );

  const updateQuery = (params: { page?: number; limit?: number; notification_type?: string }) => {
    const query = new URLSearchParams(Array.from(searchParams.entries()));

    if (params.page !== undefined) {
      query.set('page', String(params.page));
    }
    if (params.limit !== undefined) {
      query.set('limit', String(params.limit));
    }
    if (params.notification_type !== undefined) {
      if (params.notification_type === 'All') {
        query.delete('notification_type');
      } else {
        query.set('notification_type', params.notification_type);
      }
    }

    router.push(`${pathname}?${query.toString()}`);
  };

  const handleNotificationClick = (notification: Notification) => {
    addViewedNotification(notification.id);
    setViewedIds((current) => (current.includes(notification.id) ? current : [...current, notification.id]));
    setSnackbarMessage('Notification marked as read.');
  };

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    updateQuery({ page: value });
  };

  const handleLimitChange = (value: number) => {
    setLimit(value);
    updateQuery({ limit: value, page: 1 });
  };

  const handleTypeChange = (value: string) => {
    setNotificationType(value);
    updateQuery({ notification_type: value, page: 1 });
  };

  return (
    <Box>
      <Navbar />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          All Notifications
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Browse announcements by type, search message content, and paginate through campus alerts.
        </Typography>

        <Paper sx={{ p: 3, mb: 3 }} elevation={2}>
          <FilterBar
            notificationType={notificationType}
            limit={limit}
            searchText={searchText}
            onTypeChange={handleTypeChange}
            onLimitChange={handleLimitChange}
            onSearchChange={setSearchText}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" spacing={2}>
            <Typography>
              Showing {notifications.length} notifications • {unreadCount} unread
            </Typography>
            <Button onClick={refresh} variant="outlined">
              Refresh
            </Button>
          </Stack>
        </Paper>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorState message={error} onRetry={refresh} />
        ) : (
          <Box>
            <NotificationList notifications={notifications} viewedIds={viewedIds} onNotificationClick={handleNotificationClick} />
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination count={totalPages} page={page} onChange={handlePageChange} color="primary" />
            </Box>
          </Box>
        )}
      </Container>
      <Snackbar open={Boolean(snackbarMessage)} autoHideDuration={3000} onClose={() => setSnackbarMessage(null)}>
        <Alert onClose={() => setSnackbarMessage(null)} severity="success" sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
