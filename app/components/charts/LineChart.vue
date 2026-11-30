<script setup lang="ts">
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import type { ChartData, ChartOptions } from 'chart.js'

interface Series {
  label: string
  data: number[]
  color: string
  fill?: boolean
  dashed?: boolean
}

const props = withDefaults(
  defineProps<{
    labels: string[]
    series: Series[]
    height?: number
    showLegend?: boolean
    hideY?: boolean
    yMin?: number
    yMax?: number
    smooth?: boolean
    suffix?: string
  }>(),
  { height: 220, showLegend: false, hideY: false, smooth: true, suffix: '' }
)

const { isDark } = useTheme()

const chartData = computed<ChartData<'line'>>(() => ({
  labels: props.labels,
  datasets: props.series.map((item) => ({
    label: item.label,
    data: item.data,
    borderColor: item.color,
    backgroundColor: (context: { chart: { ctx: CanvasRenderingContext2D; height: number } }) => {
      const { ctx, height } = context.chart
      const gradient = ctx.createLinearGradient(0, 0, 0, height)
      gradient.addColorStop(0, `${item.color}44`)
      gradient.addColorStop(1, `${item.color}00`)
      return item.fill === false ? 'transparent' : gradient
    },
    fill: item.fill !== false,
    borderWidth: 2,
    borderDash: item.dashed ? [4, 4] : undefined,
    tension: props.smooth ? 0.38 : 0,
    pointRadius: 0,
    pointHoverRadius: 4,
    pointHoverBackgroundColor: item.color,
    pointHoverBorderColor: isDark.value ? '#080B0D' : '#FFFFFF',
    pointHoverBorderWidth: 2
  }))
}))

const chartOptions = computed<ChartOptions<'line'>>(() => {
  const grid = isDark.value ? 'rgba(255,255,255,0.06)' : 'rgba(10,20,10,0.08)'
  const tick = isDark.value ? '#6B777E' : '#7C868C'
  const tooltipBg = isDark.value ? '#151B21' : '#FFFFFF'
  const tooltipColor = isDark.value ? '#F2F5F3' : '#0B0F11'
  const border = isDark.value ? '#2D3841' : '#E2E7DD'

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    animation: { duration: 700 },
    layout: { padding: { top: 6, right: 2, left: 0, bottom: 0 } },
    plugins: {
      legend: { display: props.showLegend, labels: { color: tick, boxWidth: 8, boxHeight: 8, usePointStyle: true } },
      tooltip: {
        backgroundColor: tooltipBg,
        borderColor: border,
        borderWidth: 1,
        titleColor: tooltipColor,
        bodyColor: tick,
        padding: 10,
        cornerRadius: 10,
        displayColors: true,
        boxWidth: 8,
        boxHeight: 8,
        usePointStyle: true,
        callbacks: {
          label: (context) => ` ${context.dataset.label}: ${context.parsed.y}${props.suffix}`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: tick, font: { size: 10 }, maxRotation: 0, autoSkipPadding: 12 }
      },
      y: {
        display: !props.hideY,
        min: props.yMin,
        max: props.yMax,
        grid: { color: grid, drawTicks: false },
        border: { display: false },
        ticks: {
          color: tick,
          font: { size: 10 },
          padding: 6,
          maxTicksLimit: 4,
          callback: (value) => `${value}${props.suffix}`
        }
      }
    }
  }
})
</script>

<template>
  <div :style="{ height: `${height}px` }" class="w-full">
    <ClientOnly>
      <Line :data="chartData" :options="chartOptions" />
      <template #fallback>
        <div class="rc-skeleton h-full w-full" />
      </template>
    </ClientOnly>
  </div>
</template>
