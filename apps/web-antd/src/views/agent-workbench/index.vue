<script lang="ts" setup>
import { useBreakpoints } from '@vueuse/core';
import { Button, Card, Progress } from 'ant-design-vue';

import DemoChart from './demo-chart.vue';
import {
  autoRate,
  averageMinutes,
  dailyTaskCounts,
  durationFailed,
  employees,
  requestDetail,
  searchMatches,
  submittedKeyword,
  todos,
} from './demo-data';

defineOptions({ name: 'AgentWorkbench' });

const isTabletUp = useBreakpoints({ tablet: 768 }).greaterOrEqual('tablet');
const onDuty = employees.filter((item) => item.status === '在岗').length;
const taskTotal = dailyTaskCounts.reduce((sum, count) => sum + count, 0);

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
      :class="
        isTabletUp
          ? 'flex min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4'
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
          class="grid shrink-0 grid-cols-2 gap-4 max-[420px]:grid-cols-1 min-[1200px]:grid-cols-4"
        >
          <Card title="数字员工">
            <template #extra>{{ onDuty }}/{{ employees.length }}</template>
            <ul class="flex flex-col gap-2 text-sm">
              <li
                v-for="employee in employees"
                :key="employee.name"
                class="flex items-center justify-between gap-2"
              >
                <span>{{ employee.name }}</span>
                <span class="text-muted-foreground">{{ employee.status }}</span>
              </li>
            </ul>
          </Card>
          <Card title="近7日任务">
            <template #extra>{{ taskTotal }}</template>
            <DemoChart kind="bar" />
          </Card>
          <Card title="自动率">
            <template #extra>{{ autoRate }}%</template>
            <div class="flex justify-center">
              <Progress :percent="autoRate" type="dashboard" />
            </div>
          </Card>
          <Card title="平均耗时">
            <template #extra>
              <span v-if="!durationFailed">{{ averageMinutes }}分钟</span>
            </template>
            <template v-if="durationFailed">
              <p class="text-foreground text-sm">演示数据加载失败</p>
              <Button
                class="mt-3"
                type="primary"
                @click="durationFailed = false"
              >
                重试
              </Button>
            </template>
            <template v-else>
              <DemoChart kind="line" />
              <Button class="mt-2" @click="durationFailed = true">
                模拟失败
              </Button>
            </template>
          </Card>
        </div>

        <section
          :class="isTabletUp ? 'flex min-h-0 flex-1 flex-col' : ''"
          class="bg-card border-border rounded-lg border p-4"
        >
          <div class="mb-3 flex shrink-0 items-center justify-between gap-2">
            <h2 class="text-foreground text-base font-semibold">待办事项</h2>
            <span class="text-muted-foreground text-sm">{{
              todos.length
            }}</span>
          </div>
          <p v-if="todos.length === 0" class="text-muted-foreground text-sm">
            暂无待办
          </p>
          <ul
            v-else
            :class="isTabletUp ? 'min-h-0 flex-1 overflow-y-auto' : ''"
            class="flex flex-col gap-3"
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

        <footer
          class="text-muted-foreground flex shrink-0 flex-col gap-1 text-sm"
        >
          <p>原型版本 v0.1</p>
          <p>以下内容为演示数据</p>
        </footer>
      </template>
    </div>
  </div>
</template>
