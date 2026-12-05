import type { HabitLog } from './types'

type RecognitionResult = { transcript: string }
type RecognitionLike = {
  lang: string
  interimResults: boolean
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
}

export function startVoiceCapture(onTranscript: (text: string) => void, onError: (message: string) => void) {
  const browser = window as Window & { SpeechRecognition?: new () => RecognitionLike; webkitSpeechRecognition?: new () => RecognitionLike }
  const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition
  if (!Recognition) {
    onError('Voice capture is not available in this browser. You can still enter your habits manually.')
    return
  }
  const recognition = new Recognition()
  recognition.lang = 'en-IN'
  recognition.interimResults = false
  recognition.onresult = (event) => onTranscript(event.results[0][0].transcript)
  recognition.onerror = () => onError('We could not hear that clearly. Try again or enter your habits manually.')
  recognition.start()
}

const numberNear = (text: string, pattern: RegExp) => {
  const match = text.match(pattern)
  return match ? Number(match[1]) : undefined
}

export function parseHabitTranscript(transcript: string, draft: HabitLog): HabitLog {
  const text = transcript.toLowerCase()
  const next = { ...draft }
  const sleep = numberNear(text, /(?:slept|sleep(?:ing)?|sleep for)\s*(\d+(?:\.\d+)?)/) ?? numberNear(text, /(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\s*(?:of\s*)?sleep/)
  if (sleep !== undefined && sleep <= 24) next.sleep_hours = sleep

  const ml = numberNear(text, /(\d+(?:\.\d+)?)\s*(?:ml|millilit(?:er|re)s?)/)
  const litres = numberNear(text, /(\d+(?:\.\d+)?)\s*(?:lit(?:er|re)s?|l)\b/)
  const glasses = numberNear(text, /(\d+(?:\.\d+)?)\s*(?:glass(?:es)?|cups?)\s*(?:of\s*)?(?:water)?/)
  if (ml !== undefined && ml <= 10000) next.water_ml = Math.round(ml)
  else if (litres !== undefined && litres <= 10) next.water_ml = Math.round(litres * 1000)
  else if (glasses !== undefined && glasses <= 30) next.water_ml = Math.round(glasses * 250)

  const exercise = numberNear(text, /(?:exercis(?:ed|e)|work(?:ed)? out|walk(?:ed)?|ran|yoga for)\s*(\d+(?:\.\d+)?)/) ?? numberNear(text, /(\d+(?:\.\d+)?)\s*(?:minutes?|mins?)\s*(?:of\s*)?(?:exercise|walking|workout|yoga)?/)
  if (exercise !== undefined && exercise <= 1440) next.exercise_minutes = Math.round(exercise)
  if (/walk|walking/.test(text)) next.exercise_type = 'Walk'
  else if (/run|running/.test(text)) next.exercise_type = 'Run'
  else if (/yoga/.test(text)) next.exercise_type = 'Yoga'
  else if (/strength|weights|gym/.test(text)) next.exercise_type = 'Strength'
  return next
}

export type { RecognitionResult }
