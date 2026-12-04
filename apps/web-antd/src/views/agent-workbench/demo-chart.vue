<script lang="ts" setup>
import type { EchartsUIType } from '@vben/plugins/echarts';

import type { WorkbenchDay } from '#/api/agent-workbench';

import { ref, watch } from 'vue';

import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

import { formatDuration } from './format-duration';

const props = defineProps<{
  days: WorkbenchDay[];
  kind: 'bar' | 'line';
}>();

const chartRef = ref<EchartsUIType>();
const { renderEcharts } = useEcharts(chartRef);

watch(
  [chartRef, () => props.days],
  () => {
    if (!chartRef.value) return;
    const isBar = props.kind === 'bar';
    function formatTooltip(value: unknown) {
      if (typeof value !== 'number') return '—';
      return isBar ? `${value} 项` : formatDuration(value * 60);
    }
    void renderEcharts({
      animation: false,
      grid: {
        bottom: 0,
        containLabel: true,
        left: 0,
        right: 8,
        top: 26,
      },
      series: isBar
        ? [{ data: props.days.map((day) => day.completedCount), type: 'bar' }]
        : [
            {
              connectNulls: false,
              data: props.days.map(({ averageDuration }) =>
                averageDuration.state === 'value'
                  ? averageDuration.seconds / 60
                  : null,
              ),
              type: 'line',
            },
          ],
      tooltip: {
        trigger: isBar ? 'axis' : 'item',
        valueFormatter: formatTooltip,
      },
      xAxis: {
        axisLabel: { hideOverlap: true },
        data: props.days.map(({ date }) => date.slice(5)),
        type: 'category',
      },
      yAxis: {
        min: 0,
        minInterval: isBar ? 1 : undefined,
        name: isBar ? '项' : '分钟',
        type: 'value',
      },
    });
  },
  { flush: 'post' },
);
</script>

<template>
  <EchartsUI
    ref="chartRef"
    :aria-label="kind === 'bar' ? '每日完成量柱图' : '日均耗时折线图'"
    height="160px"
    role="img"
  />
</template>
