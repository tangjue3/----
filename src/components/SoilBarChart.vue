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
      left: 10,
      right: 10,
      top: 10,
      bottom: 10,
      containLabel: true
    },
    tooltip: {
      backgroundColor: '#022c22',
      borderColor: '#115e59',
      textStyle: {
        color: '#fff'
      },
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: props.data.map(item => item.name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: '#5eead4',
        fontSize: 12
      }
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
        name: '氮(N)',
        type: 'bar',
        stack: 'total',
        data: props.data.map(item => item.N),
        itemStyle: {
          color: '#0ea5e9'
        }
      },
      {
        name: '磷(P)',
        type: 'bar',
        stack: 'total',
        data: props.data.map(item => item.P),
        itemStyle: {
          color: '#10b981'
        }
      },
      {
        name: '钾(K)',
        type: 'bar',
        stack: 'total',
        data: props.data.map(item => item.K),
        itemStyle: {
          color: '#f59e0b'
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
  initChart();
}, { deep: true });

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  chartInstance?.dispose();
});
</script>

<template>
  <div ref="chartRef" class="w-full h-full"></div>
</template>
