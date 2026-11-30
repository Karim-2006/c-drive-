<script setup lang="ts">
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import type { ChartData, ChartOptions } from 'chart.js'

const props = withDefaults(
  defineProps<{
    labels: string[]
    data: number[]
    color?: string
    height?: number
    hideY?: boolean
    suffix?: string
    horizontal?: boolean
  }>(),
  { color: '#D4FF54', height: 200, hideY: false, suffix: '', horizontal: false }
)

const { isDark } = useTheme()

const chartData = computed<ChartData<'bar'>>(() => ({
  labels: props.labels,
  datasets: [
    {
      label: 'Value',
      data: props.data,
      backgroundColor: (context: { chart: { ctx: CanvasRenderingContext2D; height: number; width: number } }) => {
        const { ctx, height, width } = context.chart
        const gradient = props.horizontal
          ? ctx.createLinearGradient(0, 0, width, 0)
          : ctx.createLinearGradient(0, 0, 0, height)
        gradient.addColorStop(0, props.color)
        gradient.addColorStop(1, `${props.color}55`)
        return gradient
      },
      hoverBackgroundColor: props.color,
      borderRadius: 6,
      borderSkipped: false,
      maxBarThickness: 34
    }
  ]
}))

const chartOptions = computed<ChartOptions<'bar'>>(() => {
  const tick = isDark.value ? '#6B777E' : '#7C868C'
  const grid = isDark.value ? 'rgba(255,255,255,0.06)' : 'rgba(10,20,10,0.08)'
  return {
    indexAxis: props.horizontal ? 'y' : 'x',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark.value ? '#151B21' : '#FFFFFF',
        titleColor: isDark.value ? '#F2F5F3' : '#0B0F11',
        bodyColor: tick,
        borderColor: isDark.value ? '#2D3841' : '#E2E7DD',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
        callbacks: { label: (context) => ` ${context.parsed[props.horizontal ? 'x' : 'y']}${props.suffix}` }
      }
    },
    scales: {
      x: {
        display: props.horizontal ? !props.hideY : true,
        grid: { display: props.horizontal, color: grid, drawTicks: false },
        border: { display: false },
        ticks: { color: tick, font: { size: 10 }, maxRotation: 0 }
      },
      y: {
        display: props.horizontal ? true : !props.hideY,
        grid: { display: !props.horizontal, color: grid, drawTicks: false },
        border: { display: false },
        ticks: { color: tick, font: { size: 10 }, maxTicksLimit: 4 }
      }
    }
  }
})
</script>

<template>
  <div :style="{ height: `${height}px` }" class="w-full">
    <ClientOnly>
      <Bar :data="chartData" :options="chartOptions" />
      <template #fallback>
        <div class="rc-skeleton h-full w-full" />
      </template>
    </ClientOnly>
  </div>
</template>
