<script lang="ts" setup>
import { useRoute } from 'vue-router';

defineOptions({ name: 'AgentPlaceholder' });

const route = useRoute();
</script>

<template>
  <div class="p-4 text-base font-semibold">{{ route.meta.title }}</div>
</template>
