import { motion } from 'framer-motion'
import { useState } from 'react'
import type { Me, Plan, Profile, SwipeDir } from '../lib/types'
import { Face, Icon, Logo, Portrait, Verified } from './bits'

const sheet = { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' }, transition: { type: 'spring' as const, stiffness: 300, damping: 32 } }

export function Detail({ p, onClose, onAct }: { p: Profile; onClose: () => void; onAct?: (d: SwipeDir) => void }) {
  return (
    <motion.div className="sheet detail" {...sheet}>
      <div className="detail-scroll">
        <div className="detail-hero">
          <Portrait look={p.look} variant={0} />
          <button className="icon-btn float" onClick={onClose} aria-label="Close profile">
            <Icon name="down" />
          </button>
        </div>
        <div className="detail-body">
          <h2>
            {p.name} <span>{p.age}</span> {p.verified && <Verified />}
          </h2>
          <p className="muted">
            {p.job} · {p.place}, {p.km} km away
          </p>
          <p className="bio">{p.bio}</p>
          <div className="prompt-card static">
            <span>{p.prompts[0].q}</span>
            <p>{p.prompts[0].a}</p>
          </div>
          <Portrait className="detail-photo" look={p.look} variant={1} />
          <div className="chips">
            {p.interests.map((t) => (
              <span key={t} className="chip">{t}</span>
            ))}
          </div>
          <div className="prompt-card static">
            <span>{p.prompts[1].q}</span>
            <p>{p.prompts[1].a}</p>
          </div>
          <Portrait className="detail-photo" look={p.look} variant={2} />
          <button className="link danger">Report or block {p.name}</button>
        </div>
      </div>
      {onAct && (
        <div className="detail-actions">
          <button className="round pass" onClick={() => onAct('pass')} aria-label="Pass"><Icon name="x" size={28} /></button>
          <button className="round super" onClick={() => onAct('super')} aria-label="Super like"><Icon name="star" size={22} /></button>
          <button className="round like" onClick={() => onAct('like')} aria-label="Like"><Icon name="heart" size={28} /></button>
        </div>
      )}
    </motion.div>
  )
}

export function MatchModal({ me, p, onChat, onClose }: { me: Me; p: Profile; onChat: () => void; onClose: () => void }) {
  return (
    <motion.div className="match" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}>
        <Logo size={36} />
        <h1>It's a match</h1>
        <p>You and {p.name} like each other.</p>
      </motion.div>
      <div className="match-pair">
        <motion.div initial={{ x: -160, rotate: -20 }} animate={{ x: 14, rotate: -6 }} transition={{ type: 'spring', stiffness: 180, damping: 15, delay: 0.25 }}>
          <Face who={me} />
        </motion.div>
        <motion.div initial={{ x: 160, rotate: 20 }} animate={{ x: -14, rotate: 6 }} transition={{ type: 'spring', stiffness: 180, damping: 15, delay: 0.25 }}>
          <Face who={p} />
        </motion.div>
      </div>
      <button className="btn light" onClick={onChat}>Say hello</button>
      <button className="link on-dark" onClick={onClose}>Keep swiping</button>
    </motion.div>
  )
}

const TIERS: { id: Exclude<Plan, 'free'>; name: string; perks: string[]; prices: [number, number, number] }[] = [
  { id: 'plus', name: 'Plus', perks: ['Unlimited likes', 'Rewind your last swipe', '5 Super Likes a week', 'No ads'], prices: [9.99, 6.66, 4.99] },
  { id: 'gold', name: 'Gold', perks: ['Everything in Plus', 'See everyone who likes you', '1 free Boost a month', 'Your likes are seen first'], prices: [19.99, 13.33, 9.99] },
]
const TERMS = [
  { months: 1, label: '1 month' },
  { months: 3, label: '3 months', tag: 'Popular' },
  { months: 6, label: '6 months', tag: 'Best value' },
]

export function Paywall({ reason, plan, onPick, onClose }: { reason: string; plan: Plan; onPick: (p: Plan) => void; onClose: () => void }) {
  const [tier, setTier] = useState<'plus' | 'gold'>(reason.includes('likes you') || reason.includes('Boost') ? 'gold' : 'plus')
  const [term, setTerm] = useState(1)
  const t = TIERS.find((x) => x.id === tier)!
  return (
    <motion.div className={`sheet paywall tier-${tier}`} {...sheet}>
      <button className="icon-btn float" onClick={onClose} aria-label="Close">
        <Icon name="x" size={20} />
      </button>
      <div className="pay-head">
        <Logo size={30} />
        <h2>LooksMatch {t.name}</h2>
        <p>{reason}</p>
      </div>
      <div className="seg" role="tablist">
        {TIERS.map((x) => (
          <button key={x.id} role="tab" aria-selected={tier === x.id} className={tier === x.id ? 'on' : ''} onClick={() => setTier(x.id)}>
            {x.name}
          </button>
        ))}
      </div>
      <ul className="perks">
        {t.perks.map((x) => (
          <li key={x}>
            <Icon name="check" size={16} /> {x}
          </li>
        ))}
      </ul>
      <div className="terms">
        {TERMS.map((x, i) => (
          <button key={x.months} className={`term ${term === i ? 'on' : ''}`} onClick={() => setTerm(i)}>
            {x.tag && <em>{x.tag}</em>}
            <b>{x.label}</b>
            <span>£{t.prices[i].toFixed(2)}/mo</span>
          </button>
        ))}
      </div>
      <button className="btn primary" onClick={() => onPick(tier)}>
        {plan === tier ? `You're on ${t.name}` : `Get ${t.name} for £${(t.prices[term] * TERMS[term].months).toFixed(2)}`}
      </button>
      <p className="fine">Preview build: no payment is taken. Renews automatically until cancelled in your store account.</p>
    </motion.div>
  )
}
