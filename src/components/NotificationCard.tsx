'use client';

import { Card, CardActionArea, CardContent, Chip, Stack, Typography } from '@mui/material';
import { Notification } from '@/types/notification';

interface NotificationCardProps {
  notification: Notification;
  isViewed: boolean;
  onClick: () => void;
}

const statusColorMap: Record<string, 'primary' | 'success' | 'secondary' | 'default'> = {
  Placement: 'primary',
  Result: 'success',
  Event: 'secondary',
};

export default function NotificationCard({ notification, isViewed, onClick }: NotificationCardProps) {
  const date = new Date(notification.timestamp);
  const formattedTimestamp = Number(date) ? date.toLocaleString() : notification.timestamp;

  return (
    <Card
      variant="outlined"
      sx={{
        opacity: isViewed ? 0.72 : 1,
        borderColor: isViewed ? 'divider' : 'primary.main',
        transition: 'transform 150ms ease',
      }}
    >
      <CardActionArea onClick={onClick} sx={{ p: 1 }}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
            <Chip label={notification.type} color={statusColorMap[notification.type] ?? 'default'} size="small" />
            <Typography variant="caption" color="text.secondary">
              {formattedTimestamp}
            </Typography>
          </Stack>

          <Typography variant="body1" gutterBottom>
            {notification.message}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {isViewed ? 'Read' : 'Unread'} notification
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
