<script lang="ts" setup>
import { EllipsisText } from '@vben/common-ui';

export interface WorkbenchHistoryItem {
  id: string;
  name: string;
  time: string;
}

export interface WorkbenchHistoryGroup {
  items: WorkbenchHistoryItem[];
  title: string;
}

defineProps<{
  groups: WorkbenchHistoryGroup[];
}>();

const emit = defineEmits<{
  select: [id: string];
}>();
</script>

<template>
  <section class="flex min-h-0 flex-1 flex-col">
    <h2 class="text-foreground px-3 py-2 text-sm font-semibold">历史任务</h2>
    <div class="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
      <div v-for="group in groups" :key="group.title" class="mb-3">
        <h3 class="text-muted-foreground px-1 py-1 text-xs">
          {{ group.title }}
        </h3>
        <button
          v-for="item in group.items"
          :key="item.id"
          class="hover:bg-accent flex w-full items-center gap-2 rounded-md px-1 py-1.5 text-left"
          type="button"
          @click="emit('select', item.id)"
        >
          <EllipsisText class="text-foreground min-w-0 flex-1 text-sm">
            {{ item.name }}
          </EllipsisText>
          <span class="text-muted-foreground shrink-0 text-xs">{{
            item.time
          }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
