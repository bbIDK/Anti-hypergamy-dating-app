import { useEffect, useState } from 'react'
import type { AppState } from './types'

const KEY = 'looksmatch.v1'
const today = () => new Date().toISOString().slice(0, 10)

export const initialState = (): AppState => ({
  me: null,
  swipes: {},
  history: [],
  matches: [],
  chats: {},
  plan: 'free',
  day: today(),
  likesUsed: 0,
  supersUsed: 0,
  maxKm: 40,
  ageRange: [18, 45],
})

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = { ...initialState(), ...(JSON.parse(raw) as AppState) }
      if (s.day !== today()) Object.assign(s, { day: today(), likesUsed: 0, supersUsed: 0 })
      return s
    }
  } catch {
    /* storage unavailable: run in memory */
  }
  return initialState()
}

export function useAppState() {
  const [state, setState] = useState<AppState>(load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage full or blocked: keep going in memory */
    }
  }, [state])
  return [state, setState] as const
}
