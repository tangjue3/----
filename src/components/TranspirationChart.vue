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
      right: 10,
      top: 5,
      bottom: 0,
      containLabel: true
    },
    tooltip: {
      backgroundColor: '#022c22',
      borderColor: '#115e59',
      textStyle: {
        color: '#fff'
      }
    },
    xAxis: {
      type: 'category',
      data: props.data.map(item => item.time),
      show: false
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: '#5eead4',
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          color: '#0f3d35',
          type: 'dashed'
        }
      }
    },
    series: [
      {
        type: 'line',
        data: props.data.map(item => item.rate),
        smooth: true,
        symbol: 'none',
        lineStyle: {
          color: '#2dd4bf',
          width: 2
        },
        emphasis: {
          focus: 'series'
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
    series: [{
      data: props.data.map(item => item.rate)
    }]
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
