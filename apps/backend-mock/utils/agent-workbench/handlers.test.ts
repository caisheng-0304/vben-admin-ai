// @vitest-environment node

import { afterEach, expect, it, vi } from 'vitest';

import { readWorkbench } from './handlers';

vi.mock('../jwt-utils', () => ({
  verifyAccessToken: () => ({ username: 'vben' }),
}));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('跨上海午夜时保留历史任务和回执，只返回新日期落地的处置', () => {
  vi.stubGlobal('setResponseHeader', vi.fn());
  vi.useFakeTimers();
  const event = {} as Parameters<typeof readWorkbench>[0];

  vi.setSystemTime(new Date('2026-12-03T23:59:59+08:00'));
  const beforeStats = readWorkbench(event, 'statistics');
  const beforeEvents = readWorkbench(event, 'events');
  expect(beforeStats.data).toMatchObject({
    businessDate: '2026-12-03',
    totalCount: 4,
  });
  expect(beforeEvents.data).toMatchObject({
    businessDate: '2026-12-03',
    items: expect.arrayContaining([
      expect.objectContaining({
        id: 'disposal-01',
        occurredAt: '2026-12-02T16:01:00.000Z',
      }),
    ]),
  });

  vi.setSystemTime(new Date('2026-12-04T00:00:30+08:00'));
  expect(readWorkbench(event, 'events').data).toMatchObject({
    businessDate: '2026-12-04',
    items: [],
  });
  expect(readWorkbench(event, 'statistics').data).toMatchObject({
    totalCount: 2,
  });

  vi.setSystemTime(new Date('2026-12-04T00:01:01+08:00'));
  const afterStats = readWorkbench(event, 'statistics');
  const afterEvents = readWorkbench(event, 'events');
  expect(afterStats.data).toMatchObject({
    businessDate: '2026-12-04',
    autoRatePercent: 67,
    averageDuration: { seconds: 1880, state: 'value' },
    totalCount: 3,
    days: [
      { completedCount: 0, date: '2026-11-28' },
      { completedCount: 0, date: '2026-11-29' },
      { completedCount: 0, date: '2026-11-30' },
      { completedCount: 0, date: '2026-12-01' },
      { completedCount: 1, date: '2026-12-02' },
      { completedCount: 1, date: '2026-12-03' },
      { completedCount: 1, date: '2026-12-04' },
    ],
  });
  expect(afterEvents.data).toMatchObject({
    businessDate: '2026-12-04',
    items: [
      {
        id: 'disposal-16',
        occurredAt: '2026-12-03T16:01:00.000Z',
        summary: '甲站复核已挂起。',
      },
    ],
  });
});
