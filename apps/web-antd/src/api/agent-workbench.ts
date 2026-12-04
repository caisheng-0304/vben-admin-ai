import { requestClient } from './request';

interface BusinessClock {
  asOf: string;
  businessDate: string;
  timeZone: 'Asia/Shanghai';
}

export type WorkbenchDuration =
  | { seconds: null; state: 'empty' | 'unavailable' }
  | { seconds: number; state: 'value' };

export interface WorkbenchDay {
  averageDuration: WorkbenchDuration;
  completedCount: number;
  date: string;
}

export interface WorkbenchStatistics extends BusinessClock {
  autoRatePercent: null | number;
  averageDuration: WorkbenchDuration;
  days: WorkbenchDay[];
  totalCount: number;
}

export interface WorkbenchEvent {
  id: string;
  occurredAt: string;
  summary: string;
  title: string;
  type: 'dispatch' | 'review';
}

export interface WorkbenchEvents extends BusinessClock {
  items: WorkbenchEvent[];
}

export function getWorkbenchStatistics(signal: AbortSignal) {
  return requestClient.get<WorkbenchStatistics>('/agent-workbench/statistics', {
    signal,
  });
}

export function getWorkbenchEvents(signal: AbortSignal) {
  return requestClient.get<WorkbenchEvents>('/agent-workbench/events', {
    signal,
  });
}
