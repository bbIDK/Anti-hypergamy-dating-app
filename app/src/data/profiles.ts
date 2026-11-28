import type { Gender, HairStyle, Look, Profile, Prompt } from '../lib/types'

// Demo profiles are generated, illustrated placeholders. No real people.

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const WOMEN = ['Amara', 'Chloe', 'Priya', 'Sofia', 'Zara', 'Freya', 'Naomi', 'Isla', 'Leila', 'Maya', 'Erin', 'Jade', 'Hana', 'Tess', 'Ruby', 'Imani', 'Clara', 'Nina', 'Yasmin', 'Poppy', 'Elena', 'Aoife', 'Mei', 'Rosa', 'Dara', 'Lena', 'Ivy', 'Keira', 'Safiya', 'Molly']
const MEN = ['Theo', 'Kofi', 'Arjun', 'Callum', 'Mateo', 'Jonah', 'Idris', 'Finn', 'Lucas', 'Rafael', 'Owen', 'Dev', 'Marcus', 'Elliot', 'Tariq', 'Sam', 'Noah', 'Jamal', 'Reuben', 'Kai', 'Louis', 'Ezra', 'Hugo', 'Aaron', 'Niall', 'Felix', 'Zane', 'Omar', 'Jude', 'Caleb']
const JOBS = ['Product designer', 'Paediatric nurse', 'Sous chef', 'Structural engineer', 'Primary school teacher', 'Sound engineer', 'Physio', 'Barista & illustrator', 'Data analyst', 'Electrician', 'Vet nurse', 'Copywriter', 'Software developer', 'Florist', 'Paramedic', 'Architect', 'PhD student', 'Personal trainer', 'Account manager', 'Carpenter']
const PLACES = ['Hackney', 'Peckham', 'Brixton', 'Camden', 'Walthamstow', 'Clapham', 'Stratford', 'Greenwich', 'Ealing', 'Islington', 'Tooting', 'Shoreditch']
const BIOS = [
  'Sunday roasts, long walks, short patience for slow walkers.',
  'Will beat you at Mario Kart and be insufferable about it.',
  'Looking for someone to share a bag of chips with on the way home.',
  'Half marathon in the spring, mostly here for the post-run pastries.',
  'New to the area. Show me your favourite pub and I will judge it fairly.',
  'Cooks a mean curry. Cannot keep a plant alive.',
  'Gig tickets, charity shops, and a slightly unhinged group chat.',
  'Climbing on weeknights, markets on weekends.',
  'Dog person with no dog. Yours will do.',
  'I make playlists for every occasion, including this one.',
  'Tea first, then opinions.',
  'Here for the kind of date that turns into four hours.',
]
const PROMPTS: Prompt[] = [
  { q: 'A perfect Sunday looks like', a: 'Market coffee, a long walk along the canal, and a film I have already seen twice.' },
  { q: 'I will know it is going well when', a: 'We have forgotten to check our phones and the bar staff are stacking chairs.' },
  { q: 'My most controversial opinion', a: 'A picnic beats a restaurant nine times out of ten.' },
  { q: 'The way to win me over', a: 'Remember something small I said and bring it up a week later.' },
  { q: 'Two truths and a lie', a: 'I have met a llama on a train. I can juggle. I have never broken a bone.' },
  { q: 'I geek out on', a: 'Maps. Old ones, transit ones, the one in the back of a fantasy novel.' },
  { q: 'Together we could', a: 'Finally settle which chippy near here is actually the best.' },
  { q: 'My simple pleasures', a: 'Fresh sheets, the first sip of a cold drink, a train that is on time.' },
  { q: 'I am weirdly good at', a: 'Guessing the film from the first ten seconds of the soundtrack.' },
  { q: 'A green flag I look for', a: 'You are nice to waiters and you text when you are home safe.' },
  { q: 'First round is on me if', a: 'You can name three songs by the band on your T-shirt.' },
  { q: 'The last thing that made me laugh out loud', a: 'My nan describing the plot of a film she had clearly made up.' },
]
const INTERESTS = ['Climbing', 'Live music', 'Cooking', 'Football', 'Film nights', 'Running', 'Pottery', 'Gaming', 'Hiking', 'Coffee', 'Baking', 'Photography', 'Yoga', 'Board games', 'Travel', 'Vinyl', 'Cycling', 'Stand-up', 'Thrifting', 'Dogs', 'Art galleries', 'Karaoke', 'Wild swimming', 'Books']

const SKIN = ['#F6D7C3', '#EDC2A2', '#D9A47E', '#BD8259', '#96603F', '#6E4530']
const HAIR_COLORS = ['#1E1622', '#3A2618', '#5B3A21', '#8A5A2B', '#C99A52', '#A8372D', '#2A2A2A']
const TOPS = ['#22302B', '#F2EDE4', '#3F6B5C', '#B5462F', '#27496D', '#D9A441', '#7A5A44', '#1E1E24']
// Flat studio backdrops for the placeholder portraits.
const BGS: [string, string][] = [
  ['#F3D9B8', '#E9C79E'], ['#CFE3D6', '#B9D6C4'], ['#F2C9BE', '#EBB5A6'], ['#C9DDEB', '#B4CFE2'],
  ['#F1E1A8', '#EAD48A'], ['#E3D6C6', '#D6C5B0'], ['#D5DAD2', '#C3CBC0'], ['#F0D2C2', '#C9DDEB'],
]
const HAIR_W: HairStyle[] = ['long', 'long', 'bob', 'bun', 'curly', 'long']
const HAIR_M: HairStyle[] = ['short', 'short', 'buzz', 'curly', 'short', 'buzz']

const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length)]

export function randomLook(gender: Gender, seed = Date.now()): Look {
  const r = rng(seed)
  return {
    skin: pick(r, SKIN),
    hair: pick(r, gender === 'man' ? HAIR_M : gender === 'woman' ? HAIR_W : [...HAIR_M, ...HAIR_W]),
    hairColor: pick(r, HAIR_COLORS),
    top: pick(r, TOPS),
    bg: pick(r, BGS),
  }
}

function make(name: string, gender: Gender, i: number): Profile {
  const r = rng(i * 7919 + (gender === 'man' ? 13 : 101))
  const p1 = Math.floor(r() * PROMPTS.length)
  const p2 = (p1 + 1 + Math.floor(r() * (PROMPTS.length - 1))) % PROMPTS.length
  const first = Math.floor(r() * INTERESTS.length)
  return {
    id: `${gender[0]}${i}`,
    name,
    age: 21 + Math.floor(r() * 16),
    gender,
    job: pick(r, JOBS),
    place: pick(r, PLACES),
    km: 1 + Math.floor(r() * 24),
    bio: pick(r, BIOS),
    prompts: [PROMPTS[p1], PROMPTS[p2]],
    interests: [0, 5, 11, 17].map((o) => INTERESTS[(first + o) % INTERESTS.length]),
    look: randomLook(gender, i * 31 + (gender === 'man' ? 7 : 3)),
    verified: true,
    // Spread evenly so every pool has people in it.
    s: 12 + ((i * 37) % 30) * 2.7 + r() * 2,
    likesYou: r() < 0.5,
  }
}

export const PROFILES: Profile[] = [
  ...WOMEN.map((n, i) => make(n, 'woman', i)),
  ...MEN.map((n, i) => make(n, 'man', i)),
]

export const PROMPT_QUESTIONS = PROMPTS.map((p) => p.q)
export const ALL_INTERESTS = INTERESTS

export const REPLIES = [
  'Ha, okay, strong opener. How is your week going?',
  'I was hoping you would message first.',
  'Good question. Give me a second to think of an answer that makes me sound cool.',
  'Honestly? Yes. Are you free Thursday?',
  'You had me at chips.',
  'That is exactly what I would have said.',
]
