'use client';

import { useEffect, useMemo, useState } from 'react';
import { Box, Container, FormControl, InputLabel, MenuItem, Pagination, Paper, Select, SelectChangeEvent, Stack, Typography, Button, Snackbar, Alert } from '@mui/material';
import { useNotifications } from '@/hooks/useNotifications';
import Navbar from '@/components/Navbar';
import NotificationList from '@/components/NotificationList';
import Loading from '@/components/Loading';
import ErrorState from '@/components/ErrorState';
import { addViewedNotification, getViewedNotifications } from '@/utils/storage';
import { sortByPriorityDesc } from '@/utils/priority';
import { Notification } from '@/types/notification';

const DEFAULT_LIMIT = 50;
const topOptions = [10, 15, 20];

export default function PriorityPage() {
  const [topCount, setTopCount] = useState(10);
  const [viewedIds, setViewedIds] = useState<string[]>([]);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);

  const { notifications, loading, error, refresh } = useNotifications({
    page: 1,
    limit: DEFAULT_LIMIT,
    notificationType: 'All',
    searchText: '',
  });

  useEffect(() => {
    const storedViewed = getViewedNotifications();
    setViewedIds(storedViewed);
  }, []);

  const unreadNotifications = useMemo(
    () => notifications.filter((notification) => !viewedIds.includes(notification.id)),
    [notifications, viewedIds],
  );

  const sortedNotifications = useMemo(() => sortByPriorityDesc(unreadNotifications).slice(0, topCount), [unreadNotifications, topCount]);

  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    setTopCount(Number(event.target.value));
  };

  const handleNotificationClick = (notification: Notification) => {
    addViewedNotification(notification.id);
    setViewedIds((current) => (current.includes(notification.id) ? current : [...current, notification.id]));
    setSnackbarMessage('Notification marked as read.');
  };

  return (
    <Box>
      <Navbar />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Priority Inbox
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          The priority inbox surfaces unread notifications by placement, result, and event importance, with recency factored in.
        </Typography>

        <Paper sx={{ p: 3, mb: 3 }} elevation={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" spacing={2}>
            <Typography>
              Showing top {topCount} unread notifications, sorted by weight and recency.
            </Typography>
            <FormControl sx={{ minWidth: 140 }}>
              <InputLabel id="top-count-label">Top N</InputLabel>
              <Select labelId="top-count-label" value={String(topCount)} label="Top N" onChange={handleSelectChange}>
                {topOptions.map((value) => (
                  <MenuItem key={value} value={value}>
                    {value}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Paper>

        {loading ? (
          <Loading label="Loading priority notifications..." />
        ) : error ? (
          <ErrorState message={error} onRetry={refresh} />
        ) : (
          <Box>
            <Paper sx={{ p: 3, mb: 3 }} elevation={1}>
              <Stack spacing={1}>
                <Typography variant="subtitle1">Priority ranking</Typography>
                <Typography variant="body2" color="text.secondary">
                  Placement has the highest score, followed by Result and Event. Newer unread notifications are ranked above older ones.
                </Typography>
              </Stack>
            </Paper>
            {sortedNotifications.length ? (
              <NotificationList notifications={sortedNotifications} viewedIds={viewedIds} onNotificationClick={handleNotificationClick} />
            ) : (
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h6">No unread priority notifications</Typography>
                <Typography color="text.secondary">You have read all of the top notifications or there are no unread alerts in the current feed.</Typography>
                <Button variant="contained" sx={{ mt: 2 }} onClick={refresh}>
                  Refresh notifications
                </Button>
              </Paper>
            )}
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
