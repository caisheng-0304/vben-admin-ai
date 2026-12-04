export const timeZone = 'Asia/Shanghai';

const formatDate = new Intl.DateTimeFormat('sv-SE', { timeZone });

export interface Grant {
  stations: ReadonlySet<string>;
  tenant: string;
}

interface Owned {
  id: string;
  station?: string;
  tenant: string;
}

export type TaskType = 'dispatch' | 'review';

export type Result =
  | { postedAt: string; state: 'posted' }
  | { receipt: { id: string; landedAt: string }; state: 'written' }
  | { state: 'cancelled' | 'pending' };

export interface Task extends Owned {
  actions: ('confirm' | 'skip' | 'supplement' | 'view')[];
  concludedAt?: string;
  result: Result;
  triggeredAt?: string;
  type: 'fault-report' | 'ticket' | TaskType;
  waitingForHuman?: [string, string][];
}

export interface Disposal extends Owned {
  result: Result;
  summary: string;
  taskId: string;
  type: TaskType;
}

type Duration =
  | { seconds: null; state: 'empty' | 'unavailable' }
  | { seconds: number; state: 'value' };

export function dateOffset(date: string, days: number) {
  const shifted = new Date(`${date}T00:00:00Z`);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted.toISOString().slice(0, 10);
}

export function businessClock(now: Date) {
  return {
    asOf: now.toISOString(),
    businessDate: formatDate.format(now),
    timeZone,
  };
}

function resultTime(result: Result, now: number) {
  if (result.state !== 'written' && result.state !== 'posted') return;
  const value =
    result.state === 'written' ? result.receipt.landedAt : result.postedAt;
  const time = Date.parse(value);
  return Number.isFinite(time) && time <= now ? time : undefined;
}

function authorized(
  row: Owned,
  grant: Grant,
): row is { station: string } & Owned {
  return (
    row.tenant === grant.tenant &&
    !!row.station &&
    grant.stations.has(row.station)
  );
}

function duration(task: Task): null | number {
  const start = Date.parse(task.triggeredAt ?? '');
  const end = Date.parse(task.concludedAt ?? '');
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return null;
  }

  const intervals: [number, number][] = [];
  for (const [from, to] of task.waitingForHuman ?? []) {
    const left = Date.parse(from);
    const right = Date.parse(to);
    if (!Number.isFinite(left) || !Number.isFinite(right) || right < left) {
      return null;
    }
    if (left < end && right > start) {
      intervals.push([Math.max(start, left), Math.min(end, right)]);
    }
  }

  let waiting = 0;
  let coveredUntil = start;
  for (const [left, right] of intervals.sort(([a], [b]) => a - b)) {
    waiting += Math.max(0, right - Math.max(left, coveredUntil));
    coveredUntil = Math.max(coveredUntil, right);
  }
  return (end - start - waiting) / 1000;
}

function average(values: (null | number)[]): Duration {
  if (values.length === 0) return { seconds: null, state: 'empty' };
  let sum = 0;
  for (const value of values) {
    if (value === null) return { seconds: null, state: 'unavailable' };
    sum += value;
  }
  return { seconds: sum / values.length, state: 'value' };
}

export function readStatistics(tasks: Task[], grant: Grant, now: Date) {
  const clock = businessClock(now);
  const buckets = new Map(
    Array.from({ length: 7 }, (_, i) => [
      dateOffset(clock.businessDate, i - 6),
      [] as (null | number)[],
    ]),
  );
  const counted = new Set<string>();
  let automatic = 0;
  for (const task of tasks) {
    if (
      (task.type !== 'dispatch' && task.type !== 'review') ||
      !authorized(task, grant) ||
      counted.has(task.id)
    ) {
      continue;
    }
    const completed = resultTime(task.result, now.getTime());
    if (completed === undefined) continue;
    const bucket = buckets.get(formatDate.format(completed));
    if (!bucket) continue;

    counted.add(task.id);
    bucket.push(duration(task));
    if (task.actions.every((action) => action === 'view' || action === 'skip'))
      automatic++;
  }

  return {
    ...clock,
    autoRatePercent:
      counted.size > 0 ? Math.round((automatic / counted.size) * 100) : null,
    averageDuration: average([...buckets.values()].flat()),
    days: [...buckets].map(([date, values]) => ({
      averageDuration: average(values),
      completedCount: values.length,
      date,
    })),
    totalCount: counted.size,
  };
}

export function readEvents(
  disposals: Disposal[],
  grant: Grant,
  now: Date,
  stationNames: Readonly<Record<string, string>>,
) {
  const clock = businessClock(now);
  const seen = new Set<string>();
  const items = [];
  for (const disposal of disposals) {
    if (!authorized(disposal, grant) || seen.has(disposal.id)) continue;
    const occurred = resultTime(disposal.result, now.getTime());
    if (
      occurred === undefined ||
      formatDate.format(occurred) !== clock.businessDate
    )
      continue;

    const { id, station, summary, type } = disposal;
    seen.add(id);
    items.push({
      id,
      occurredAt: new Date(occurred).toISOString(),
      summary,
      title: `${stationNames[station] ?? station}低效处置`,
      type,
    });
  }
  items.sort((a, b) => {
    if (a.occurredAt !== b.occurredAt)
      return a.occurredAt < b.occurredAt ? 1 : -1;
    return a.id < b.id ? -1 : 1;
  });
  return { ...clock, items };
}
