<script lang="ts" setup>
import { ref, watch } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { Button } from 'ant-design-vue';

import {
  completeTodo,
  type DemoTask,
  type DemoTodo,
  detailRequest,
  restoreAfterDetail,
  tasks,
  todos,
} from './demo-data';

defineOptions({ name: 'WorkbenchDetailDrawer' });

const record = ref<{
  mode: 'process' | 'view';
  task: DemoTask;
  todo?: DemoTodo;
} | null>(null);
let shownSeq = 0;

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange(isOpen) {
    if (!isOpen) {
      record.value = null;
      shownSeq = 0;
      restoreAfterDetail();
    }
  },
  showConfirmButton: false,
  title: '任务详情',
});

watch(detailRequest, (request) => {
  if (!request) {
    return;
  }
  const seq = request.seq;
  record.value = null;
  const task = tasks.value.find((item) => item.id === request.taskId);
  if (detailRequest.value?.seq !== seq || !task) {
    return;
  }
  const todo = request.todoId
    ? todos.value.find((item) => item.id === request.todoId)
    : undefined;
  if (request.mode === 'process' && !todo) {
    return;
  }
  shownSeq = seq;
  record.value = { mode: request.mode, task, todo };
  drawerApi.setState({
    class: window.innerWidth < 768 ? 'w-screen max-w-none' : 'w-[480px]',
    title: request.mode === 'process' ? '处理待办' : '任务详情',
  });
  drawerApi.open();
});

function finish() {
  const current = record.value;
  if (!current?.todo || shownSeq !== detailRequest.value?.seq) {
    return;
  }
  completeTodo(current.todo.id);
  drawerApi.close();
}
</script>

<template>
  <Drawer>
    <div v-if="record" class="flex flex-col gap-4 text-sm">
      <div>
        <p class="text-muted-foreground">任务名称</p>
        <p class="text-foreground mt-1">{{ record.task.name }}</p>
      </div>
      <div>
        <p class="text-muted-foreground">任务说明</p>
        <p class="text-foreground mt-1">
          {{ record.task.description || '无' }}
        </p>
      </div>
      <div>
        <p class="text-muted-foreground">时间</p>
        <p class="text-foreground mt-1">{{ record.task.time }}</p>
      </div>
      <div v-if="record.mode === 'process' && record.todo">
        <p class="text-muted-foreground">待办说明</p>
        <p class="text-foreground mt-1">{{ record.todo.description }}</p>
        <Button class="mt-4" type="primary" @click="finish">完成处理</Button>
      </div>
    </div>
  </Drawer>
</template>
