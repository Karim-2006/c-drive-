import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)
Chart.defaults.font.family =
  'Inter, "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
Chart.defaults.font.size = 11

export default defineNuxtPlugin(() => ({}))
