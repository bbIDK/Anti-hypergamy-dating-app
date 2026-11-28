export type Gender = 'woman' | 'man' | 'nonbinary'
export type Seeking = 'women' | 'men' | 'everyone'
export type Plan = 'free' | 'plus' | 'gold'
export type SwipeDir = 'like' | 'pass' | 'super'

export type HairStyle = 'short' | 'long' | 'bun' | 'curly' | 'buzz' | 'bob'

/** Parameters for the illustrated placeholder portraits used by demo profiles. */
export interface Look {
  skin: string
  hair: HairStyle
  hairColor: string
  top: string
  bg: [string, string]
}

export interface Prompt {
  q: string
  a: string
}

export interface Profile {
  id: string
  name: string
  age: number
  gender: Gender
  job: string
  place: string
  km: number
  bio: string
  prompts: Prompt[]
  interests: string[]
  look: Look
  verified: boolean
  /** Hidden pool score, 0-100. Never rendered anywhere in the UI. */
  s: number
  /** Demo only: whether this profile has already liked the user. */
  likesYou: boolean
}

export interface Me {
  name: string
  age: number
  gender: Gender
  seeking: Seeking
  photos: string[]
  look: Look
  bio: string
  prompts: Prompt[]
  interests: string[]
  verified: boolean
  /** Hidden pool score, 0-100. Never rendered anywhere in the UI. */
  s: number
}

export interface Msg {
  from: 'me' | 'them'
  text: string
  at: number
}

export interface AppState {
  me: Me | null
  swipes: Record<string, SwipeDir>
  history: string[]
  matches: { id: string; at: number }[]
  chats: Record<string, Msg[]>
  plan: Plan
  day: string
  likesUsed: number
  supersUsed: number
  maxKm: number
  ageRange: [number, number]
}
