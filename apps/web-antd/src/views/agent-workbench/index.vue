<script lang="ts" setup>
import { computed, ref } from 'vue';

import { useBreakpoints } from '@vueuse/core';
import { Alert, Button, Card, Progress, Spin } from 'ant-design-vue';

import DemoChart from './demo-chart.vue';
import {
  employees,
  requestDetail,
  searchMatches,
  submittedKeyword,
  todos,
} from './demo-data';
import EventStream from './event-stream.vue';
import { formatDuration } from './format-duration';
import { useWorkbenchReads } from './use-workbench-reads';

defineOptions({ name: 'AgentWorkbench' });

const breakpoints = useBreakpoints({ desktop: 1200, tablet: 768 });
const isDesktop = breakpoints.greaterOrEqual('desktop');
const isTabletUp = breakpoints.greaterOrEqual('tablet');
const content = ref<HTMLElement>();
const overview = ref<HTMLElement>();
const sharedScroller = computed(() =>
  isTabletUp.value
    ? content.value
    : (content.value?.closest('main') ?? undefined),
);
const defaultView = computed(() => submittedKeyword.value === null);
const { businessDate, events, online, statistics } =
  useWorkbenchReads(defaultView);
const {
  data: metrics,
  error: metricsError,
  loading: metricsLoading,
} = statistics;
const {
  data: eventSnapshot,
  error: eventError,
  loading: eventLoading,
} = events;
const duration = computed(() => metrics.value?.averageDuration);
const period = computed(() => {
  const days = metrics.value?.days;
  return days?.length ? `${days[0]?.date} 至 ${days.at(-1)?.date}` : '近 7 日';
});
const unavailableDays = computed(() =>
  metrics.value?.days
    .filter((day) => day.averageDuration.state === 'unavailable')
    .map(({ date }) => date.slice(5))
    .join('、'),
);
const onDuty = employees.filter((item) => item.status === '在岗').length;

function rememberTrigger() {
  const active = document.activeElement;
  const scroller =
    active instanceof HTMLElement ? active.closest('.overflow-y-auto') : null;
  const top = scroller instanceof HTMLElement ? scroller.scrollTop : 0;
  return () => {
    if (scroller instanceof HTMLElement) {
      scroller.scrollTop = top;
    }
    if (active instanceof HTMLElement) {
      active.focus();
    }
  };
}

function openTask(taskId: string) {
  requestDetail(taskId, 'view', undefined, rememberTrigger());
}

function processTodo(todoId: string, taskId: string) {
  requestDetail(taskId, 'process', todoId, rememberTrigger());
}
</script>

<template>
  <div
    :class="
      isTabletUp
        ? 'flex h-full min-h-0 flex-1 flex-col'
        : 'flex min-h-full flex-col'
    "
  >
    <h1
      class="bg-card border-border text-foreground shrink-0 border-b px-6 py-4 text-lg font-semibold"
    >
      工作台
    </h1>
    <div
      ref="content"
      :class="
        isTabletUp
          ? `flex min-h-0 flex-1 flex-col gap-4 p-4 ${defaultView ? 'overflow-y-auto [overflow-anchor:none]' : 'overflow-hidden'}`
          : 'flex flex-col gap-4 p-4'
      "
    >
      <template v-if="submittedKeyword !== null">
        <p
          v-if="searchMatches.length === 0"
          class="text-muted-foreground text-sm"
        >
          未找到相关任务
        </p>
        <ul v-else class="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
          <li v-for="task in searchMatches" :key="task.id">
            <button
              class="hover:bg-accent flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left"
              type="button"
              @click="openTask(task.id)"
            >
              <span class="text-foreground min-w-0 flex-1 text-sm">
                {{ task.name }}
              </span>
              <span class="text-muted-foreground shrink-0 text-xs">
                {{ task.time }}
              </span>
            </button>
          </li>
        </ul>
      </template>
      <template v-else>
        <div
          class="grid min-w-0 items-start gap-4 min-[1200px]:[grid-template-columns:minmax(0,1fr)_clamp(17rem,25vw,24rem)]"
        >
          <div
            ref="overview"
            class="agent-workbench-overview flex min-w-0 flex-col gap-4"
          >
            <section aria-label="工作台统计" class="min-w-0">
              <p class="text-muted-foreground mb-2 text-xs">{{ period }}</p>
              <Alert
                v-if="metricsError || !online"
                :message="
                  metricsError === 'forbidden'
                    ? '无权读取工作台统计'
                    : '工作台统计读取失败'
                "
                class="mb-3"
                show-icon
                type="warning"
              >
                <template #action>
                  <Button
                    :disabled="!online"
                    :loading="metricsLoading"
                    aria-label="重试"
                    size="small"
                    @click="statistics.refresh"
                  >
                    重试
                  </Button>
                </template>
              </Alert>
              <div v-else-if="!metrics" class="mb-3" role="status">
                <Spin tip="正在加载工作台统计" />
              </div>
              <div
                class="grid grid-cols-2 gap-4 max-[420px]:grid-cols-1 min-[1480px]:grid-cols-4"
              >
                <Card title="数字员工">
                  <template #extra>
                    {{ onDuty }}/{{ employees.length }}
                  </template>
                  <ul class="flex flex-col gap-2 text-sm">
                    <li
                      v-for="employee in employees"
                      :key="employee.name"
                      class="flex items-center justify-between gap-2"
                    >
                      <span>{{ employee.name }}</span>
                      <span class="text-muted-foreground">{{
                        employee.status
                      }}</span>
                    </li>
                  </ul>
                </Card>
                <template v-if="metrics">
                  <Card title="近 7 日完成量">
                    <template #extra>{{ metrics.totalCount }} 项</template>
                    <DemoChart :days="metrics.days" kind="bar" />
                  </Card>
                  <Card title="自动率">
                    <template #extra>
                      {{
                        metrics.autoRatePercent === null
                          ? '—'
                          : `${metrics.autoRatePercent}%`
                      }}
                    </template>
                    <div
                      v-if="metrics.autoRatePercent !== null"
                      class="flex justify-center"
                    >
                      <Progress
                        :percent="metrics.autoRatePercent"
                        :width="104"
                        type="dashboard"
                      />
                    </div>
                  </Card>
                  <Card title="平均耗时">
                    <template #extra>
                      {{
                        duration?.state === 'value'
                          ? formatDuration(duration.seconds)
                          : '—'
                      }}
                    </template>
                    <DemoChart :days="metrics.days" kind="line" />
                    <p
                      v-if="unavailableDays"
                      class="text-muted-foreground mt-2 text-xs"
                    >
                      不可核算：{{ unavailableDays }}
                    </p>
                  </Card>
                </template>
              </div>
            </section>

            <section class="bg-card border-border rounded-lg border p-4">
              <div
                class="mb-3 flex shrink-0 items-center justify-between gap-2"
              >
                <h2 class="text-foreground text-base font-semibold">
                  待办事项
                </h2>
                <span class="text-muted-foreground text-sm">{{
                  todos.length
                }}</span>
              </div>
              <p
                v-if="todos.length === 0"
                class="text-muted-foreground text-sm"
              >
                暂无待办
              </p>
              <ul
                v-else
                class="flex flex-col gap-3 min-[768px]:max-h-[clamp(10rem,36dvh,24rem)] min-[768px]:overflow-y-auto"
              >
                <li
                  v-for="todo in todos"
                  :key="todo.id"
                  class="border-border flex flex-col gap-2 border-t pt-3 first:border-t-0 first:pt-0 min-[768px]:flex-row min-[768px]:items-center"
                >
                  <div class="min-w-0 flex-1">
                    <p class="text-foreground text-sm font-medium">
                      {{ todo.type }}
                    </p>
                    <p class="text-muted-foreground text-sm">
                      {{ todo.description }}
                    </p>
                  </div>
                  <div
                    class="flex items-center justify-between gap-3 min-[768px]:flex-col min-[768px]:items-end"
                  >
                    <p class="text-muted-foreground text-sm">{{ todo.wait }}</p>
                    <Button
                      type="primary"
                      @click="processTodo(todo.id, todo.taskId)"
                    >
                      去处理
                    </Button>
                  </div>
                </li>
              </ul>
            </section>
          </div>
          <div
            class="min-w-0 min-[1200px]:sticky min-[1200px]:top-0 min-[1200px]:h-[calc(100dvh-9.5rem)]"
          >
            <EventStream
              :business-date="businessDate"
              :desktop="isDesktop"
              :error="eventError"
              :loading="eventLoading"
              :online="online"
              :shared-overview="overview"
              :shared-scroller="sharedScroller"
              :snapshot="eventSnapshot"
              @retry="events.refresh"
            />
          </div>
        </div>

        <footer
          class="text-muted-foreground flex shrink-0 flex-col gap-1 text-sm"
        >
          <p>原型版本 v0.1</p>
          <p>数字员工和待办为演示数据</p>
        </footer>
      </template>
    </div>
  </div>
</template>

<style scoped>
:global(main:has(.agent-workbench-overview)) {
  overflow-anchor: none;
}
</style>
