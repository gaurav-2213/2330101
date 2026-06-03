export interface Notification {
  id: string;
  type: 'Event' | 'Result' | 'Placement' | string;
  message: string;
  timestamp: string;
}
