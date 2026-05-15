export type OperationalEventLevel = 'info' | 'warn' | 'error';

export interface OperationalEventInput {
  timestamp?: string;
  event: string;
  level: OperationalEventLevel;
  message: string;
  requestId?: string;
  statusCode?: number;
  critical?: boolean;
}

export interface RecentOperationalEvent {
  timestamp: string;
  event: string;
  level: OperationalEventLevel;
  message: string;
  requestId?: string;
  statusCode?: number;
}
