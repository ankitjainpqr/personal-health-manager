export type HabitLog = {
  id?: string
  user_id?: string
  log_date: string
  water_ml: number
  sleep_hours: number
  exercise_minutes: number
  exercise_type: string
  note: string
}

export type HealthGoals = {
  water_ml: number
  sleep_hours: number
  exercise_minutes: number
}

export const defaultGoals: HealthGoals = {
  water_ml: 2000,
  sleep_hours: 8,
  exercise_minutes: 30,
}
