import type { Disposal, Grant, Result, Task } from './read-model';

import { dateOffset } from './read-model';

export const stationNames = { a: '甲站', b: '乙站' };

export function stationGrant(...stations: string[]): Grant {
  return { stations: new Set(stations), tenant: 'demo' };
}

export function grantFor(username: string) {
  switch (username) {
    case 'admin': {
      return stationGrant('b');
    }
    case 'jack': {
      return stationGrant();
    }
    case 'vben': {
      return stationGrant('a');
    }
    default: {
      return null;
    }
  }
}

export function receipt(id: string, landedAt: string): Result {
  return { receipt: { id, landedAt }, state: 'written' };
}

export function workbenchFixtures() {
  // Keep ledger dates fixed across requests and Mock server restarts.
  const date = '2026-12-03';
  const at = (offset: number, time: string) =>
    `${dateOffset(date, offset)}T${time}+08:00`;
  const reviewHoldReceipt = receipt(
    'receipt-review-dec04-hold',
    at(1, '00:01:00'),
  );

  function task(
    id: string,
    offset: number,
    seconds: number,
    patch: Partial<Task> = {},
  ): Task {
    return {
      actions: [],
      concludedAt: at(offset, '14:00:00'),
      id,
      result: receipt(`receipt-${id}`, at(offset, '14:01:00')),
      station: 'a',
      tenant: 'demo',
      triggeredAt: new Date(
        Date.parse(at(offset, '14:00:00')) - seconds * 1000,
      ).toISOString(),
      type: 'dispatch',
      ...patch,
    };
  }

  const tasks: Task[] = [
    task('dispatch-1', -6, 624, { actions: ['view'] }),
    task('dispatch-2', -6, 1236, { actions: ['supplement'] }),
    task('review-1', -1, 5400, { type: 'review' }),
    task('cross-midnight', 0, 120, {
      concludedAt: at(-1, '23:59:00'),
      result: receipt('receipt-cross-midnight', at(0, '00:01:00')),
      triggeredAt: at(-1, '23:57:00'),
    }),
    task('outside-window', -7, 120),
    task('other-kind', -1, 120, { type: 'ticket' }),
    task('fault-report', -1, 120, { type: 'fault-report' }),
    task('cancelled', -1, 120, { result: { state: 'cancelled' } }),
    task('partial-dispatch', 0, 120, { result: { state: 'pending' } }),
    task('review-dec04-hold', 1, 120, {
      actions: ['confirm'],
      concludedAt: at(0, '23:59:00'),
      result: reviewHoldReceipt,
      triggeredAt: at(0, '23:57:00'),
      type: 'review',
    }),
    task('station-b-dispatch', -1, 300, { actions: ['confirm'], station: 'b' }),
    task('other-tenant', -1, 60, { tenant: 'other' }),
    task('missing-station', -1, 60, { station: undefined }),
  ];

  function disposal(
    id: string,
    time: string,
    type: Disposal['type'],
    summary: string,
    mode: 'posted' | 'written' = 'written',
  ): Disposal {
    return {
      id,
      result:
        mode === 'posted'
          ? { postedAt: at(0, time), state: 'posted' }
          : receipt(`receipt-${id}`, at(0, time)),
      station: 'a',
      summary,
      taskId: 'partial-dispatch',
      tenant: 'demo',
      type,
    };
  }

  const disposals: Disposal[] = [
    {
      id: 'disposal-01',
      result: receipt('receipt-cross-midnight', at(0, '00:01:00')),
      station: 'a',
      summary: '甲站设备 A 已完成派单。',
      taskId: 'cross-midnight',
      tenant: 'demo',
      type: 'dispatch',
    },
    {
      id: 'disposal-02',
      result: { postedAt: at(0, '00:02:00'), state: 'posted' },
      station: 'a',
      summary: '甲站设备 B 暂不派单，原因已落账。',
      taskId: 'partial-dispatch',
      tenant: 'demo',
      type: 'dispatch',
    },
    {
      id: 'disposal-03',
      result: receipt('receipt-b-review', at(0, '00:01:00')),
      station: 'b',
      summary: '乙站设备 C 低效复核已退回。',
      taskId: 'station-b-review',
      tenant: 'demo',
      type: 'review',
    },
    disposal(
      'disposal-04',
      '07:12:00',
      'dispatch',
      '甲站逆变器 1 号已完成派单。',
    ),
    disposal(
      'disposal-05',
      '07:46:00',
      'review',
      '甲站箱变 A 低效复核已退回。',
    ),
    disposal(
      'disposal-06',
      '08:18:00',
      'dispatch',
      '甲站汇流箱 3 号与同站告警已并单。',
    ),
    disposal(
      'disposal-07',
      '08:41:00',
      'review',
      '甲站组件组串 12 复核验收通过。',
    ),
    disposal(
      'disposal-08',
      '09:05:00',
      'dispatch',
      '甲站电缆接头过热暂不派单，已记录原因。',
      'posted',
    ),
    disposal(
      'disposal-09',
      '09:27:00',
      'review',
      '甲站电能表偏差复核已挂起，等待现场补资料。',
    ),
    disposal(
      'disposal-10',
      '09:48:00',
      'dispatch',
      '甲站风机变桨告警已忽略，依据为重复告警。',
      'posted',
    ),
    disposal(
      'disposal-11',
      '10:16:00',
      'review',
      '甲站 SVG 无功复核补录后已退回。',
    ),
    disposal(
      'disposal-12',
      '11:33:00',
      'dispatch',
      '甲站升压站冷却风机已完成派单。',
    ),
    disposal(
      'disposal-13',
      '13:20:00',
      'review',
      '甲站保护装置定值复核验收通过。',
    ),
    disposal(
      'disposal-14',
      '14:55:00',
      'dispatch',
      '甲站光伏区通讯中断补录后已完成派单。',
    ),
    disposal('disposal-15', '16:08:00', 'review', '甲站储能舱温升复核已挂起。'),
    {
      id: 'disposal-16',
      result: reviewHoldReceipt,
      station: 'a',
      summary: '甲站复核已挂起。',
      taskId: 'review-dec04-hold',
      tenant: 'demo',
      type: 'review',
    },
  ];

  return { disposals, task, tasks };
}
