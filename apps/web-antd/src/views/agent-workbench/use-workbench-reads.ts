import type { WorkbenchEvents } from '#/api/agent-workbench';

import type { Ref } from 'vue';
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';

import { useAccessStore, useUserStore } from '@vben/stores';

import { useEventListener, useOnline } from '@vueuse/core';

import {
  getWorkbenchEvents,
  getWorkbenchStatistics,
} from '#/api/agent-workbench';

type Clock = Pick<WorkbenchEvents, 'asOf' | 'businessDate' | 'timeZone'>;
type ReadError = 'forbidden' | 'unavailable';

const DAY = 86_400_000;
const POLL = 30_000;

function createRead<T extends Clock>(
  request: (signal: AbortSignal) => Promise<T>,
  canRead: () => boolean,
  observeClock: (clock: Clock) => boolean,
) {
  const data = shallowRef<T>();
  const loading = ref(false);
  const error = ref<ReadError>();
  let pending: AbortController | undefined;

  async function refresh() {
    if (pending || !canRead()) return;
    const requestController = new AbortController();
    pending = requestController;
    loading.value = true;

    try {
      // A response generated before midnight can arrive after the other panel
      // has advanced the business date.
      for (let attempt = 0; attempt < 2; attempt++) {
        const result = await request(requestController.signal);
        if (pending !== requestController) return;
        if (!observeClock(result)) continue;
        data.value = result;
        error.value = undefined;
        return;
      }
      error.value = 'unavailable';
    } catch (error_) {
      if (pending !== requestController) return;
      const status = (error_ as { status?: number } | undefined)?.status;
      if (status === 401 || status === 403) data.value = undefined;
      error.value = status === 403 ? 'forbidden' : 'unavailable';
    } finally {
      if (pending === requestController) {
        pending = undefined;
        loading.value = false;
      }
    }
  }

  function cancel() {
    pending?.abort();
    pending = undefined;
    loading.value = false;
  }

  function reset() {
    cancel();
    data.value = undefined;
    error.value = undefined;
  }

  return { cancel, data, error, loading, refresh, reset };
}

export function useWorkbenchReads(defaultView: Readonly<Ref<boolean>>) {
  const access = useAccessStore();
  const user = useUserStore();
  const online = useOnline();
  const businessDate = ref('');
  let mounted = false;
  let latestAsOf = -Infinity;
  let midnightAt = 0;
  let midnightTimer: ReturnType<typeof setTimeout> | undefined;
  let pollTimer: ReturnType<typeof setInterval> | undefined;

  function canRead() {
    return mounted && defaultView.value && !!access.accessToken && online.value;
  }

  const statistics = createRead(getWorkbenchStatistics, canRead, observeClock);
  const events = createRead(getWorkbenchEvents, canRead, observeClock);

  function observeClock(clock: Clock) {
    if (clock.businessDate < businessDate.value) return false;
    if (clock.businessDate !== businessDate.value) {
      businessDate.value = clock.businessDate;
      // A statistics response can identify the new day before the events response.
      if (events.data.value?.businessDate !== clock.businessDate) {
        events.data.value = undefined;
      }
    }
    const asOf = Date.parse(clock.asOf);
    if (asOf > latestAsOf) {
      latestAsOf = asOf;
      const dayStart = Date.parse(`${clock.businessDate}T00:00:00+08:00`);
      const delay = Math.max(0, dayStart + DAY - asOf);
      midnightAt = Date.now() + delay;
      clearTimeout(midnightTimer);
      midnightTimer = setTimeout(checkDay, delay);
    }
    return true;
  }

  function checkDay() {
    if (!midnightAt || Date.now() < midnightAt) return;
    midnightAt = 0;
    clearTimeout(midnightTimer);
    businessDate.value = new Date(
      Date.parse(`${businessDate.value}T00:00:00Z`) + DAY,
    )
      .toISOString()
      .slice(0, 10);
    events.reset();
    statistics.cancel();
    refresh();
  }

  function refresh() {
    void statistics.refresh();
    void events.refresh();
  }

  function refreshVisible() {
    if (document.hidden) return;
    checkDay();
    refresh();
  }

  function resetView() {
    latestAsOf = -Infinity;
    midnightAt = 0;
    clearTimeout(midnightTimer);
    statistics.reset();
    events.reset();
    businessDate.value = '';
    refresh();
  }

  watch(
    [defaultView, () => user.userInfo?.username, () => access.accessToken],
    resetView,
    { flush: 'sync' },
  );
  watch(online, (connected) => {
    if (connected) {
      refreshVisible();
    } else {
      for (const resource of [statistics, events]) {
        resource.cancel();
        resource.error.value ??= 'unavailable';
      }
    }
  });
  useEventListener(document, 'visibilitychange', refreshVisible);

  onMounted(() => {
    mounted = true;
    refresh();
    pollTimer = setInterval(refreshVisible, POLL);
  });
  onBeforeUnmount(() => {
    mounted = false;
    clearInterval(pollTimer);
    resetView();
  });

  return { businessDate, events, online, statistics };
}
