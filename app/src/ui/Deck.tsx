import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { Profile, SwipeDir } from '../lib/types'
import { Icon, Portrait, Verified } from './bits'

export interface Forced {
  dir: SwipeDir
  n: number
}

function Card({ p, active, forced, guard, onSwiped, onOpen }: { p: Profile; active: boolean; forced: Forced | null; guard: (d: SwipeDir) => boolean; onSwiped: (d: SwipeDir) => void; onOpen: () => void }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useTransform(x, [-320, 320], [-16, 16])
  const likeO = useTransform(x, [24, 120], [0, 1])
  const passO = useTransform(x, [-120, -24], [1, 0])
  const superO = useTransform(y, [-150, -50], [1, 0])
  const [photo, setPhoto] = useState(0)
  const [gone, setGone] = useState(false)

  const settle = () => {
    animate(x, 0, { type: 'spring', stiffness: 420, damping: 28 })
    animate(y, 0, { type: 'spring', stiffness: 420, damping: 28 })
  }

  const fly = (dir: SwipeDir) => {
    if (gone) return
    if (!guard(dir)) return settle()
    setGone(true)
    if (dir === 'super') animate(y, -900, { duration: 0.38, ease: 'easeIn' }).then(() => onSwiped(dir))
    else {
      animate(y, y.get() + 40, { duration: 0.3 })
      animate(x, dir === 'like' ? 560 : -560, { duration: 0.3, ease: 'easeIn' }).then(() => onSwiped(dir))
    }
  }

  useEffect(() => {
    if (forced && active) fly(forced.dir)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forced?.n])

  return (
    <motion.div className="card-wrap" initial={false} animate={{ scale: active ? 1 : 0.94, y: active ? 0 : 14, opacity: active ? 1 : 0.7 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }}>
      <motion.article
        className="card"
        style={{ x, y, rotate }}
        drag={active && !gone}
        dragElastic={0.9}
        dragMomentum={false}
        whileDrag={{ cursor: 'grabbing' }}
        onDragEnd={(_, info) => {
          if (info.offset.x > 110 || info.velocity.x > 700) fly('like')
          else if (info.offset.x < -110 || info.velocity.x < -700) fly('pass')
          else if (info.offset.y < -130 && Math.abs(info.offset.x) < 90) fly('super')
          else settle()
        }}
        onTap={(e, info) => {
          const el = (e.target as HTMLElement).closest('.card') as HTMLElement | null
          if (!el || (e.target as HTMLElement).closest('button')) return
          const r = el.getBoundingClientRect()
          setPhoto((n) => (info.point.x - r.left > r.width / 2 ? Math.min(2, n + 1) : Math.max(0, n - 1)))
        }}
      >
        <Portrait className="card-photo" look={p.look} variant={photo} />
        <div className="card-bars" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <i key={i} className={i === photo ? 'on' : ''} />
          ))}
        </div>
        <motion.span className="stamp stamp-like" style={{ opacity: likeO }}>LIKE</motion.span>
        <motion.span className="stamp stamp-pass" style={{ opacity: passO }}>PASS</motion.span>
        <motion.span className="stamp stamp-super" style={{ opacity: superO }}>SUPER</motion.span>
        <div className="card-info">
          <div className="card-text">
            <h2>
              {p.name} <span>{p.age}</span> {p.verified && <Verified />}
            </h2>
            <p className="card-meta">
              {p.job} · <Icon name="pin" size={14} /> {p.place}, {p.km} km
            </p>
            <p className="card-teaser">
              {photo === 0 ? p.bio : photo === 1 ? (<><em>{p.prompts[0].q}</em> {p.prompts[0].a}</>) : p.interests.join(' · ')}
            </p>
          </div>
          <button className="card-more" onClick={onOpen} aria-label={`Open ${p.name}'s profile`}>
            <Icon name="info" size={22} />
          </button>
        </div>
      </motion.article>
    </motion.div>
  )
}

export function Deck({ deck, forced, guard, onSwiped, onOpen }: { deck: Profile[]; forced: Forced | null; guard: (d: SwipeDir) => boolean; onSwiped: (p: Profile, d: SwipeDir) => void; onOpen: (p: Profile) => void }) {
  const visible = deck.slice(0, 2)
  return (
    <div className="deck">
      {visible
        .map((p, i) => <Card key={p.id} p={p} active={i === 0} forced={i === 0 ? forced : null} guard={guard} onSwiped={(d) => onSwiped(p, d)} onOpen={() => onOpen(p)} />)
        .reverse()}
    </div>
  )
}
