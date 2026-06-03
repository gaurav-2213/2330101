'use client';

import { Grid, Typography } from '@mui/material';
import NotificationCard from '@/components/NotificationCard';
import { Notification } from '@/types/notification';

interface NotificationListProps {
  notifications: Notification[];
  viewedIds: string[];
  onNotificationClick: (notification: Notification) => void;
}

export default function NotificationList({ notifications, viewedIds, onNotificationClick }: NotificationListProps) {
  if (!notifications.length) {
    return <Typography>No notifications are available for this filter.</Typography>;
  }

  return (
    <Grid container spacing={2}>
      {notifications.map((notification) => (
        <Grid item xs={12} md={6} key={notification.id}>
          <NotificationCard
            notification={notification}
            isViewed={viewedIds.includes(notification.id)}
            onClick={() => onNotificationClick(notification)}
          />
        </Grid>
      ))}
    </Grid>
  );
}
