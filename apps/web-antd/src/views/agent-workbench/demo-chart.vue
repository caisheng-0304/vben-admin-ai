<script lang="ts" setup>
import type { EchartsUIType } from '@vben/plugins/echarts';

import { onMounted, ref } from 'vue';

import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

import { dailyLabels, dailyMinutes, dailyTaskCounts } from './demo-data';

const props = defineProps<{
  kind: 'bar' | 'line';
}>();

const chartRef = ref<EchartsUIType>();
const { renderEcharts } = useEcharts(chartRef);

onMounted(() => {
  const values = props.kind === 'bar' ? dailyTaskCounts : dailyMinutes;
  renderEcharts({
    grid: {
      bottom: 0,
      containLabel: true,
      left: 0,
      right: 8,
      top: 16,
    },
    series: [
      {
        data: values,
        type: props.kind,
      },
    ],
    tooltip: {
      trigger: 'item',
    },
    xAxis: {
      data: dailyLabels,
      type: 'category',
    },
    yAxis: {
      type: 'value',
    },
  });
});
</script>

<template>
  <EchartsUI ref="chartRef" height="160px" />
</template>
