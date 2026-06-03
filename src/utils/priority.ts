import { Notification } from '@/types/notification';

const typeWeightMap: Record<string, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

export const calculatePriority = (notification: Notification): number => {
  const weight = typeWeightMap[notification.type] ?? 1;
  const timestamp = Date.parse(notification.timestamp) || 0;
  return weight * 1000000000 + timestamp;
};

export const sortByPriorityDesc = (notifications: Notification[]): Notification[] => {
  return [...notifications].sort((a, b) => calculatePriority(b) - calculatePriority(a));
};
