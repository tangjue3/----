<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue';
import * as echarts from 'echarts';

const props = defineProps({
  data: {
    type: Array,
    required: true
  }
});

const chartRef = ref(null);
let chartInstance = null;

const initChart = () => {
  if (!chartRef.value) return;

  chartInstance = echarts.init(chartRef.value);

  const option = {
    grid: {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: props.data.map(item => item.time),
      show: false
    },
    yAxis: {
      type: 'value',
      show: false,
      min: 0,
      max: 200
    },
    series: [
      {
        type: 'line',
        data: props.data.map(item => item.freq1),
        smooth: true,
        symbol: 'none',
        lineStyle: {
          color: '#2dd4bf',
          width: 1
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0.05, color: 'rgba(45, 212, 191, 0.8)' },
            { offset: 0.95, color: 'rgba(45, 212, 191, 0)' }
          ])
        }
      },
      {
        type: 'line',
        data: props.data.map(item => item.freq3),
        smooth: false,
        step: 'start',
        symbol: 'none',
        lineStyle: {
          color: '#f43f5e',
          width: 1
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0.05, color: 'rgba(244, 63, 94, 0.8)' },
            { offset: 0.95, color: 'rgba(244, 63, 94, 0)' }
          ])
        }
      }
    ]
  };

  chartInstance.setOption(option);
};

const handleResize = () => {
  chartInstance?.resize();
};

onMounted(() => {
  initChart();
  window.addEventListener('resize', handleResize);
});

watch(() => props.data, () => {
  chartInstance?.setOption({
    xAxis: {
      data: props.data.map(item => item.time)
    },
    series: [
      {
        data: props.data.map(item => item.freq1)
      },
      {
        data: props.data.map(item => item.freq3)
      }
    ]
  });
}, { deep: true });

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  chartInstance?.dispose();
});
</script>

<template>
  <div ref="chartRef" class="w-full h-full"></div>
</template>
