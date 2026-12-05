import type { HabitLog } from './types'

const today = new Date()
const atDay = (offset: number) => {
  const d = new Date(today)
  d.setDate(today.getDate() + offset)
  return d.toISOString().slice(0, 10)
}

export const demoLogs: HabitLog[] = [
  { log_date: atDay(-6), water_ml: 1800, sleep_hours: 7.5, exercise_minutes: 25, exercise_type: 'Walk', note: '' },
  { log_date: atDay(-5), water_ml: 2200, sleep_hours: 8, exercise_minutes: 35, exercise_type: 'Strength', note: '' },
  { log_date: atDay(-4), water_ml: 1600, sleep_hours: 6.8, exercise_minutes: 0, exercise_type: '', note: '' },
  { log_date: atDay(-3), water_ml: 2100, sleep_hours: 7.7, exercise_minutes: 30, exercise_type: 'Yoga', note: '' },
  { log_date: atDay(-2), water_ml: 2400, sleep_hours: 8.2, exercise_minutes: 42, exercise_type: 'Walk', note: '' },
  { log_date: atDay(-1), water_ml: 1900, sleep_hours: 7.4, exercise_minutes: 20, exercise_type: 'Walk', note: '' },
  { log_date: atDay(0), water_ml: 1250, sleep_hours: 7.8, exercise_minutes: 18, exercise_type: 'Walk', note: '' },
]

export const localInsight = (logs: HabitLog[]) => {
  const recent = logs.slice(-7)
  const avgSleep = recent.length ? recent.reduce((sum, item) => sum + Number(item.sleep_hours || 0), 0) / recent.length : 0
  const avgWater = recent.length ? recent.reduce((sum, item) => sum + Number(item.water_ml || 0), 0) / recent.length : 0
  const activeDays = recent.filter((item) => Number(item.exercise_minutes || 0) > 0).length
  return `You logged activity on ${activeDays} of the last ${recent.length} days. Your average sleep was ${avgSleep.toFixed(1)} hours, and your water intake averaged ${Math.round(avgWater).toLocaleString()} ml. Small, steady check-ins make your patterns easier to see.`
}

export { atDay }
