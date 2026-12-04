<script lang="ts" setup>
import type { WorkbenchEvents } from '#/api/agent-workbench';

import { computed, nextTick, ref, watch } from 'vue';

import { useEventListener, useResizeObserver } from '@vueuse/core';
import { Alert, Button, Empty, Spin, Tag, Timeline } from 'ant-design-vue';

const props = defineProps<{
  businessDate: string;
  desktop: boolean;
  error?: 'forbidden' | 'unavailable';
  loading: boolean;
  online: boolean;
  sharedOverview?: HTMLElement;
  sharedScroller?: HTMLElement;
  snapshot?: WorkbenchEvents;
}>();
const emit = defineEmits<{ retry: [] }>();

const root = ref<HTMLElement>();
const list = ref<HTMLElement>();
const paused = ref(false);
const failed = computed(() => !!props.error || !props.online);
const canFollow = computed(
  () => !!props.snapshot?.items.length && paused.value,
);
const timeFormat = new Intl.DateTimeFormat('zh-CN', {
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
  minute: '2-digit',
  month: '2-digit',
  timeZone: 'Asia/Shanghai',
});
const scroller = computed(() =>
  props.desktop ? list.value : props.sharedScroller,
);
let controlledTop: number | undefined;

function eventRows() {
  return [
    ...(list.value?.querySelectorAll<HTMLElement>('[data-event-id]') ?? []),
  ];
}

function viewportTop(container: HTMLElement) {
  return container.getBoundingClientRect().top + container.clientTop;
}

function movedIntoEvents(container: HTMLElement) {
  return props.desktop
    ? container.scrollTop > 1
    : !!list.value &&
        list.value.getBoundingClientRect().top < viewportTop(container) - 1;
}

useEventListener(
  scroller,
  'scroll',
  () => {
    const container = scroller.value;
    if (!container) return;
    if (controlledTop === container.scrollTop) return;
    controlledTop = undefined;
    if (props.snapshot?.items.length && movedIntoEvents(container)) {
      paused.value = true;
    }
  },
  { passive: true },
);

function scrollTo(container: HTMLElement, top: number) {
  container.scrollTop = top;
  controlledTop = container.scrollTop;
}

let overviewHeight: number | undefined;
watch(scroller, () => {
  overviewHeight = undefined;
});
useResizeObserver(
  () => (props.desktop ? undefined : props.sharedOverview),
  ([entry]) => {
    const container = scroller.value;
    const panel = root.value;
    if (!entry || !container || !panel || props.desktop) return;
    const height = entry.contentRect.height;
    const change = height - (overviewHeight ?? height);
    overviewHeight = height;
    // On narrow screens a statistics alert can resize the content above the
    // events without changing the event snapshot.
    if (
      paused.value &&
      change &&
      panel.getBoundingClientRect().top - change <= viewportTop(container)
    ) {
      scrollTo(container, container.scrollTop + change);
    }
  },
);

function toLatest(explicit = false) {
  const container = scroller.value;
  if (!container || !list.value) return;
  if (props.desktop) {
    scrollTo(container, 0);
  } else if (explicit || movedIntoEvents(container)) {
    if (!root.value) return;
    const delta =
      root.value.getBoundingClientRect().top - viewportTop(container);
    scrollTo(container, container.scrollTop + delta);
  }
}

function resume() {
  paused.value = false;
  toLatest(true);
  list.value?.focus({ preventScroll: true });
}

watch(
  [() => props.businessDate, () => props.snapshot, failed, () => props.error],
  async ([date, snapshot, , error], [oldDate, oldSnapshot]) => {
    const container = scroller.value;
    if (!container) return;
    const reset =
      date !== oldDate || error === 'forbidden' || snapshot?.items.length === 0;
    if (reset) paused.value = false;
    const top = viewportTop(container);
    const bottom = top + container.clientHeight;
    const firstVisible = paused.value
      ? eventRows().find((row) => {
          const bounds = row.getBoundingClientRect();
          return bounds.bottom > top && bounds.top < bottom;
        })
      : undefined;
    const anchorId = firstVisible?.dataset.eventId;
    const offset = firstVisible
      ? firstVisible.getBoundingClientRect().top - top
      : 0;
    const wasInEvents = movedIntoEvents(container);
    await nextTick();
    if (
      container !== scroller.value ||
      date !== props.businessDate ||
      snapshot !== props.snapshot
    )
      return;
    if (paused.value && anchorId) {
      const row = eventRows().find((item) => item.dataset.eventId === anchorId);
      if (row) {
        const delta =
          row.getBoundingClientRect().top - viewportTop(container) - offset;
        scrollTo(container, container.scrollTop + delta);
      }
    } else if (!paused.value && (reset || snapshot !== oldSnapshot)) {
      toLatest(reset && wasInEvents);
    }
  },
);
</script>

<template>
  <section
    ref="root"
    aria-labelledby="workbench-events-title"
    class="bg-card border-border flex min-w-0 flex-col rounded-lg border p-4 min-[1200px]:h-full min-[1200px]:min-h-0"
  >
    <header
      class="flex shrink-0 flex-wrap items-center justify-between gap-2 pb-3"
    >
      <div>
        <h2
          id="workbench-events-title"
          class="text-foreground text-base font-semibold"
        >
          AI 事件流
        </h2>
        <p class="text-muted-foreground text-xs">今日 {{ businessDate }}</p>
      </div>
      <Tag v-if="snapshot && !failed" color="green">实时运行中</Tag>
      <Button v-if="canFollow" size="small" @click="resume">回到最新</Button>
    </header>
    <Alert
      v-if="failed"
      :message="error === 'forbidden' ? '无权读取当日事件' : '当日事件读取失败'"
      class="mb-3 shrink-0"
      show-icon
      type="warning"
    >
      <template #action>
        <Button
          :disabled="!online"
          :loading="loading"
          aria-label="重试"
          size="small"
          @click="emit('retry')"
        >
          重试
        </Button>
      </template>
    </Alert>
    <div
      ref="list"
      :tabindex="desktop ? 0 : -1"
      aria-label="当日成功处置"
      class="min-w-0 min-[1200px]:min-h-0 min-[1200px]:flex-1 min-[1200px]:overflow-y-auto"
      role="region"
    >
      <div
        v-if="loading && !snapshot && !failed"
        class="flex justify-center py-8"
        role="status"
      >
        <Spin tip="正在加载当日事件" />
      </div>
      <Empty
        v-else-if="snapshot?.items.length === 0 && !failed"
        description="今日暂无处置记录"
      />
      <Timeline v-else-if="snapshot?.items.length" class="px-1 pt-3">
        <Timeline.Item v-for="item in snapshot.items" :key="item.id">
          <article :data-event-id="item.id" class="break-words">
            <div class="flex flex-wrap items-center gap-y-1">
              <Tag :color="item.type === 'dispatch' ? 'blue' : 'purple'">
                {{ item.type === 'dispatch' ? '低效派单' : '低效复核' }}
              </Tag>
              <time
                :datetime="item.occurredAt"
                class="text-muted-foreground text-xs"
              >
                {{ timeFormat.format(new Date(item.occurredAt)) }}
              </time>
            </div>
            <p class="text-foreground mt-1 font-medium">{{ item.title }}</p>
            <p class="text-muted-foreground mt-1">{{ item.summary }}</p>
          </article>
        </Timeline.Item>
      </Timeline>
    </div>
  </section>
</template>

<style scoped>
[role='region'] {
  overflow-anchor: none;
}
</style>
