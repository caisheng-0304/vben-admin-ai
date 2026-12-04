// @vitest-environment node

import type { Disposal } from './read-model';

import { describe, expect, it } from 'vitest';

import {
  receipt,
  stationGrant,
  stationNames,
  workbenchFixtures,
} from './fixtures';
import { readEvents, readStatistics } from './read-model';

const now = new Date('2026-12-03T12:00:00+08:00');
const a = stationGrant('a');
const beforeMidnight = new Date('2026-12-02T23:59:59+08:00');
const afterMidnight = new Date('2026-12-03T00:01:01+08:00');
const { disposals, task, tasks } = workbenchFixtures();

describe('统计样例（F-02）', () => {
  it('验收 AC-01 按上海时区和办结回执零填充近七天，排除窗口外及范围外任务', () => {
    const result = readStatistics(tasks, a, now);
    expect(result.businessDate).toBe('2026-12-03');
    expect(
      result.days.map(({ date, completedCount }) => [date, completedCount]),
    ).toEqual([
      ['2026-11-27', 2],
      ['2026-11-28', 0],
      ['2026-11-29', 0],
      ['2026-11-30', 0],
      ['2026-12-01', 0],
      ['2026-12-02', 1],
      ['2026-12-03', 1],
    ]);
    expect(result.totalCount).toBe(4);
    expect(
      readStatistics(
        tasks.filter(({ id }) => id === 'cross-midnight'),
        a,
        beforeMidnight,
      ).totalCount,
    ).toBe(0);
  });

  it('验收 AC-02 自动率为 60%、67%、0%，仅查看和跳过保留原分类', () => {
    const auto = task('auto', -1, 60, { actions: ['view', 'skip'] });
    const auto2 = task('auto-2', -1, 100);
    const auto3 = task('auto-3', -1, 100);
    const human = task('human', -1, 60, { actions: ['supplement'] });
    const human2 = task('human-2', -1, 100, { actions: ['confirm'] });
    const pending = task('pending', -1, 100, { result: { state: 'pending' } });
    const cancelled = task('cancelled', -1, 100, {
      result: { state: 'cancelled' },
    });
    for (const [group, percent, total] of [
      [[auto, auto2, auto3, human, human2], 60, 5],
      [[auto, auto2, human], 67, 3],
      [[human, human2], 0, 2],
    ] as const) {
      expect(
        readStatistics([...group, pending, cancelled], a, now),
      ).toMatchObject({
        autoRatePercent: percent,
        totalCount: total,
      });
    }
  });

  it('验收 AC-03 合并重叠待办，只扣 35 分钟，结论之后的回执等待不计耗时', () => {
    const manual = task('timed', -1, 3000, {
      actions: ['confirm'],
      waitingForHuman: [
        ['2026-12-02T13:25:00+08:00', '2026-12-02T13:50:00+08:00'],
        ['2026-12-02T13:15:00+08:00', '2026-12-02T13:35:00+08:00'],
      ],
    });
    const quick = task('quick', -1, 300);
    const bad = task('bad', -1, 60, { triggeredAt: undefined });
    const otherDay = task('other-day', -6, 5400);
    const good = readStatistics([manual, quick], a, now);
    expect(good.averageDuration).toEqual({ seconds: 600, state: 'value' });

    const mixed = readStatistics([manual, bad, otherDay], a, now);
    expect(mixed).toMatchObject({ autoRatePercent: 67, totalCount: 3 });
    expect(mixed.averageDuration).toEqual({
      seconds: null,
      state: 'unavailable',
    });
    expect(mixed.days[5]).toMatchObject({
      averageDuration: { seconds: null, state: 'unavailable' },
      completedCount: 2,
    });
    expect(mixed.days[0]?.averageDuration).toEqual({
      seconds: 5400,
      state: 'value',
    });
    expect(mixed.days[1]?.averageDuration).toEqual({
      seconds: null,
      state: 'empty',
    });
  });

  it('验收 AC-07 当前授权先筛选样本，撤销为空，恢复后按本站完整重算', () => {
    const east = readStatistics(tasks, a, now);
    const west = readStatistics(tasks, stationGrant('b'), now);
    expect(east).toMatchObject({ autoRatePercent: 75, totalCount: 4 });
    expect(west).toMatchObject({
      autoRatePercent: 0,
      averageDuration: { seconds: 300, state: 'value' },
      totalCount: 1,
    });
    expect(east.averageDuration).toEqual({ seconds: 1845, state: 'value' });
    expect(readStatistics(tasks, stationGrant(), now)).toMatchObject({
      autoRatePercent: null,
      averageDuration: { seconds: null, state: 'empty' },
      totalCount: 0,
    });
    expect(readStatistics(tasks, stationGrant('a'), now)).toEqual(east);
  });

  it('验收 AC-09 跳过仍待办，派单、落账、忽略按任务结清，复核与再次判断新轮次另计', () => {
    const skipped = task('skip', -1, 60, {
      actions: ['skip'],
      result: { state: 'pending' },
    });
    const dispatch = task('dispatch', -1, 60);
    const deferred = task('deferred', -1, 60, {
      actions: ['confirm'],
      result: { postedAt: '2026-12-02T14:00:00+08:00', state: 'posted' },
    });
    const ignored = task('ignored', -1, 60);
    const redetermination = task('ignored-round-2', -1, 60);
    const review = task('review-after-return', -1, 60, { type: 'review' });
    expect(
      readStatistics([skipped, dispatch, deferred, ignored], a, now).totalCount,
    ).toBe(3);
    expect(
      readStatistics(
        [
          skipped,
          dispatch,
          deferred,
          ignored,
          ignored,
          redetermination,
          review,
        ],
        a,
        now,
      ).totalCount,
    ).toBe(5);
  });

  it('验收 AC-10 原始秒数用于加权窗口平均，追加异常改变完成数但不污染正常日', () => {
    const initial = tasks.slice(0, 3);
    const before = readStatistics(initial, a, now);
    expect(before.averageDuration).toEqual({ seconds: 2420, state: 'value' });
    expect(before.days[0]?.averageDuration).toEqual({
      seconds: 930,
      state: 'value',
    });
    expect(before.days[5]?.averageDuration).toEqual({
      seconds: 5400,
      state: 'value',
    });
    const after = readStatistics(
      [...initial, task('invalid', -6, 100, { concludedAt: undefined })],
      a,
      now,
    );
    expect(after.averageDuration.state).toBe('unavailable');
    expect(after.days[0]).toMatchObject({
      averageDuration: { seconds: null, state: 'unavailable' },
      completedCount: 3,
    });
    expect(after.days[5]).toEqual(before.days[5]);
  });
});

describe('当日处置样例（F-02）', () => {
  const action = (id: string, patch: Partial<Disposal> = {}): Disposal => ({
    id,
    result: receipt(`receipt-${id}`, '2026-12-03T09:35:00+08:00'),
    station: 'a',
    summary: '甲站复核已退回。',
    taskId: 'partial-dispatch',
    tenant: 'demo',
    type: 'review',
    ...patch,
  });
  const eventIds = (input: Disposal[], date = now) =>
    readEvents(input, a, date, stationNames).items.map(({ id }) => id);

  it('验收 AC-04、09 逐笔成功入列，失败与跳过无事件，最终人工办结仅计一次', () => {
    const first = action('01');
    const second = action('02');
    const last = action('03');
    const failure = action('02', { result: { state: 'pending' } });
    const skip = action('skip', { result: { state: 'pending' } });
    const posted = disposals.find(({ id }) => id === 'disposal-02');
    if (!posted) throw new Error('缺少落账样例 disposal-02');
    const pending = task('partial-dispatch', -1, 60, {
      result: { state: 'pending' },
    });
    const finished = task('partial-dispatch', -1, 60, { actions: ['confirm'] });

    expect(eventIds([first, failure, skip])).toEqual(['01']);
    expect(readStatistics([pending], a, now).totalCount).toBe(0);
    expect(eventIds([first, failure, second, posted])).toEqual([
      '01',
      '02',
      'disposal-02',
    ]);
    expect(eventIds([first, second, last, last])).toEqual(['01', '02', '03']);
    expect(readStatistics([finished, finished], a, now)).toMatchObject({
      autoRatePercent: 0,
      averageDuration: { seconds: 60, state: 'value' },
      totalCount: 1,
    });
  });

  it('验收 AC-05、07、11 账本和回执决定入列日，权限和字段按契约投影', () => {
    const returnEvent = action('returned', {
      result: receipt('receipt-return-01', '2026-12-02T22:00:00+08:00'),
    });
    const defer = action('deferred', {
      result: { postedAt: '2026-12-02T16:00:00+08:00', state: 'posted' },
      type: 'dispatch',
    });
    const hold = action('hold', {
      result: receipt('receipt-hold-01', '2026-12-03T00:01:00+08:00'),
      summary: '甲站复核已挂起。',
    });
    const old = action('old', {
      result: receipt('receipt-old', '2026-12-01T22:00:00+08:00'),
    });
    const nonEvents = [
      'failed',
      'transferred',
      'viewed',
      'skipped',
      'waiting',
    ].map((id) => action(id, { result: { state: 'pending' } }));
    const journal = [
      defer,
      old,
      ...nonEvents,
      returnEvent,
      hold,
      hold,
      action('alien', { tenant: 'other' }),
      action('unowned', { station: undefined }),
    ];
    expect(eventIds(journal, beforeMidnight)).toEqual(['returned', 'deferred']);
    expect(eventIds(journal, afterMidnight)).toEqual(['hold']);
    expect(
      readEvents(journal, stationGrant(), now, stationNames).items,
    ).toEqual([]);
    const items = readEvents(
      journal,
      stationGrant('a'),
      now,
      stationNames,
    ).items;
    expect(items).toEqual([
      {
        id: 'hold',
        occurredAt: '2026-12-02T16:01:00.000Z',
        title: '甲站低效处置',
        summary: '甲站复核已挂起。',
        type: 'review',
      },
    ]);
    expect(journal.find(({ id }) => id === items[0]?.id)?.result).toEqual({
      receipt: { id: 'receipt-hold-01', landedAt: '2026-12-03T00:01:00+08:00' },
      state: 'written',
    });
    expect(
      readEvents(disposals, stationGrant('b'), now, stationNames).items.map(
        ({ id }) => id,
      ),
    ).toEqual(['disposal-03']);
  });
});
