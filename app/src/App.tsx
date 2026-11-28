import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { PROFILES, REPLIES } from './data/profiles'
import { buildDeck, FREE_LIKES_PER_DAY, FREE_SUPERS_PER_DAY, inPool, updateScore } from './lib/matching'
import { initialState, useAppState } from './lib/store'
import type { Profile, SwipeDir } from './lib/types'
import { Face, Icon, Logo, Portrait, Verified, Wordmark } from './ui/bits'
import { Deck, type Forced } from './ui/Deck'
import { Onboarding } from './ui/Onboarding'
import { Detail, MatchModal, Paywall } from './ui/Sheets'

type Tab = 'discover' | 'likes' | 'chats' | 'me'
const byId = (id: string) => PROFILES.find((p) => p.id === id)!

export default function App() {
  const [state, setState] = useAppState()
  const [started, setStarted] = useState(false)
  const [tab, setTab] = useState<Tab>('discover')
  const [forced, setForced] = useState<Forced | null>(null)
  const [open, setOpen] = useState<Profile | null>(null)
  const [matched, setMatched] = useState<Profile | null>(null)
  const [paywall, setPaywall] = useState<string | null>(null)
  const [chat, setChat] = useState<string | null>(null)
  const [toast, setToast] = useState('')
  const me = state.me

  const deck = useMemo(() => buildDeck(state, PROFILES), [state])
  const admirers = useMemo(() => (me ? PROFILES.filter((p) => inPool(me, p) && p.likesYou && !state.swipes[p.id]) : []), [me, state.swipes])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2200)
    return () => clearTimeout(t)
  }, [toast])

  if (!me) {
    if (!started)
      return (
        <Shell>
          <div className="screen welcome">
            <div className="welcome-art" aria-hidden="true">
              {PROFILES.slice(3, 8).map((p, i) => (
                <motion.div key={p.id} className={`wa wa-${i}`} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i, type: 'spring', stiffness: 120, damping: 14 }}>
                  <Portrait look={p.look} />
                </motion.div>
              ))}
            </div>
            <div className="welcome-copy">
              <Logo size={40} />
              <h1>
                looks<b>match</b>
              </h1>
              <p>Dating on a level playing field. Meet people who are actually going to like you back.</p>
              <button className="btn light" onClick={() => setStarted(true)}>Create account</button>
              <p className="fine">By continuing you agree to our Terms and Privacy Policy. 18+ only.</p>
            </div>
          </div>
        </Shell>
      )
    return (
      <Shell>
        <Onboarding onExit={() => setStarted(false)} onDone={(m) => setState((s) => ({ ...s, me: m }))} />
      </Shell>
    )
  }

  const act = (p: Profile, dir: SwipeDir) => {
    setState((s) => {
      const liked = dir !== 'pass'
      const isMatch = liked && p.likesYou
      return {
        ...s,
        swipes: { ...s.swipes, [p.id]: dir },
        history: [...s.history, p.id],
        likesUsed: s.likesUsed + (liked ? 1 : 0),
        supersUsed: s.supersUsed + (dir === 'super' ? 1 : 0),
        matches: isMatch ? [{ id: p.id, at: Date.now() }, ...s.matches] : s.matches,
        // Being liked or passed by someone in your pool nudges your own hidden score.
        me: s.me && { ...s.me, s: updateScore(s.me.s, p.s, p.likesYou ? 'like' : 'pass', 0.4) },
      }
    })
    if (dir !== 'pass' && p.likesYou) setTimeout(() => setMatched(p), 250)
  }

  const allowed = (dir: SwipeDir) => {
    if (dir === 'pass' || state.plan !== 'free') return true
    if (dir === 'super' && state.supersUsed >= FREE_SUPERS_PER_DAY) return setPaywall('You have used today\'s free Super Like.'), false
    if (state.likesUsed >= FREE_LIKES_PER_DAY) return setPaywall('You are out of likes for today.'), false
    return true
  }

  const press = (dir: SwipeDir) => {
    if (!deck.length) return
    setForced({ dir, n: Date.now() })
  }

  const rewind = () => {
    if (state.plan === 'free') return setPaywall('Passed on someone by mistake? Rewind brings them back.')
    const last = state.history[state.history.length - 1]
    if (!last) return setToast('Nothing to rewind')
    setState((s) => {
      const swipes = { ...s.swipes }
      delete swipes[last]
      return { ...s, swipes, history: s.history.slice(0, -1), matches: s.matches.filter((m) => m.id !== last) }
    })
  }

  const boost = () => (state.plan === 'gold' ? setToast('Boost on. You are a top profile for 30 minutes') : setPaywall('Boost puts you in front of more people for 30 minutes.'))

  const send = (id: string, text: string) => {
    setState((s) => ({ ...s, chats: { ...s.chats, [id]: [...(s.chats[id] ?? []), { from: 'me', text, at: Date.now() }] } }))
    setTimeout(
      () => setState((s) => ({ ...s, chats: { ...s.chats, [id]: [...(s.chats[id] ?? []), { from: 'them', text: REPLIES[(s.chats[id]?.length ?? 0) % REPLIES.length], at: Date.now() }] } })),
      1700,
    )
  }

  return (
    <Shell>
      <div className="screen app">
        <header className="top">
          <Wordmark />
          {tab === 'discover' && (
            <button className="pill" onClick={() => setPaywall('Get more from LooksMatch.')}>
              {state.plan === 'free' ? 'Upgrade' : state.plan === 'plus' ? 'Plus' : 'Gold'}
            </button>
          )}
        </header>

        <main className="view">
          {tab === 'discover' &&
            (deck.length ? (
              <>
                <Deck
                  deck={deck}
                  forced={forced}
                  onOpen={setOpen}
                  guard={allowed}
                  onSwiped={(p, d) => {
                    setForced(null)
                    act(p, d)
                  }}
                />
                <div className="actions">
                  <button className="round small rewind" onClick={rewind} aria-label="Rewind"><Icon name="undo" size={20} /></button>
                  <button className="round pass" onClick={() => press('pass')} aria-label="Pass"><Icon name="x" size={30} /></button>
                  <button className="round small super" onClick={() => press('super')} aria-label="Super like"><Icon name="star" size={22} /></button>
                  <button className="round like" onClick={() => press('like')} aria-label="Like"><Icon name="heart" size={30} /></button>
                  <button className="round small boost" onClick={boost} aria-label="Boost"><Icon name="bolt" size={20} /></button>
                </div>
              </>
            ) : (
              <div className="empty">
                <div className="orbit"><i /><i /></div>
                <h2>You're all caught up</h2>
                <p>New people join every day. Widen your distance or age range to see more now.</p>
                <button className="btn primary" onClick={() => setTab('me')}>Adjust filters</button>
              </div>
            ))}

          {tab === 'likes' && (
            <div className="pad">
              <h1 className="h">Likes you</h1>
              <p className="muted">{admirers.length ? `${admirers.length} ${admirers.length === 1 ? 'person has' : 'people have'} already liked you.` : 'No new likes yet. Keep swiping.'}</p>
              <div className="grid">
                {admirers.map((p) => (
                  <button key={p.id} className={`tile ${state.plan === 'gold' ? '' : 'locked'}`} onClick={() => (state.plan === 'gold' ? setOpen(p) : setPaywall('See everyone who likes you and match instantly.'))}>
                    <Portrait look={p.look} />
                    <span>{state.plan === 'gold' ? `${p.name}, ${p.age}` : <Icon name="lock" size={18} />}</span>
                  </button>
                ))}
              </div>
              {state.plan !== 'gold' && admirers.length > 0 && (
                <button className="btn gold sticky" onClick={() => setPaywall('See everyone who likes you and match instantly.')}>See who likes you</button>
              )}
            </div>
          )}

          {tab === 'chats' && (
            <div className="pad">
              <h1 className="h">Matches</h1>
              {state.matches.length === 0 ? (
                <p className="muted">When you and someone both swipe right, they show up here.</p>
              ) : (
                <>
                  <div className="new-matches">
                    {state.matches.filter((m) => !state.chats[m.id]?.length).map((m) => (
                      <button key={m.id} onClick={() => setChat(m.id)}>
                        <Portrait look={byId(m.id).look} />
                        <span>{byId(m.id).name}</span>
                      </button>
                    ))}
                  </div>
                  <ul className="threads">
                    {state.matches.filter((m) => state.chats[m.id]?.length).map((m) => {
                      const msgs = state.chats[m.id]
                      const last = msgs[msgs.length - 1]
                      return (
                        <li key={m.id}>
                          <button onClick={() => setChat(m.id)}>
                            <Portrait look={byId(m.id).look} />
                            <div>
                              <b>{byId(m.id).name}</b>
                              <p>{last.from === 'me' ? 'You: ' : ''}{last.text}</p>
                            </div>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </>
              )}
            </div>
          )}

          {tab === 'me' && (
            <div className="pad me">
              <div className="me-head">
                <div className="me-photo"><Face who={me} /></div>
                <h1 className="h">
                  {me.name}, {me.age} <Verified />
                </h1>
                <p className="muted">Photo verified</p>
              </div>
              <button className="plan-card" onClick={() => setPaywall('Get more from LooksMatch.')}>
                <Logo size={26} />
                <div>
                  <b>{state.plan === 'free' ? 'Upgrade to Plus or Gold' : `LooksMatch ${state.plan === 'plus' ? 'Plus' : 'Gold'}`}</b>
                  <span>{state.plan === 'free' ? `${Math.max(0, FREE_LIKES_PER_DAY - state.likesUsed)} likes left today` : 'Unlimited likes, Rewind and more'}</span>
                </div>
              </button>
              <div className="prompt-card static">
                <span>{me.prompts[0]?.q}</span>
                <p>{me.prompts[0]?.a}</p>
              </div>
              <div className="chips">
                {me.interests.map((t) => <span key={t} className="chip">{t}</span>)}
              </div>
              <h3>Discovery</h3>
              <label className="slider" htmlFor="set-km">
                <span>Maximum distance <b>{state.maxKm} km</b></span>
                <input id="set-km" type="range" min={2} max={80} value={state.maxKm} onChange={(e) => setState((s) => ({ ...s, maxKm: +e.target.value }))} />
              </label>
              <label className="slider" htmlFor="set-age">
                <span>Oldest age shown <b>{state.ageRange[1]}</b></span>
                <input id="set-age" type="range" min={20} max={60} value={state.ageRange[1]} onChange={(e) => setState((s) => ({ ...s, ageRange: [18, +e.target.value] }))} />
              </label>
              <label className="slider" htmlFor="set-seek">
                <span>Show me</span>
                <select id="set-seek" value={me.seeking} onChange={(e) => setState((s) => ({ ...s, me: { ...s.me!, seeking: e.target.value as typeof me.seeking } }))}>
                  <option value="women">Women</option>
                  <option value="men">Men</option>
                  <option value="everyone">Everyone</option>
                </select>
              </label>
              <button className="link danger" onClick={() => { setState(initialState()); setStarted(false); setTab('discover') }}>
                Sign out and reset this preview
              </button>
            </div>
          )}
        </main>

        <nav className="tabs">
          {([['discover', 'cards', 'Discover'], ['likes', 'heart', 'Likes'], ['chats', 'chat', 'Matches'], ['me', 'user', 'Profile']] as const).map(([id, icon, label]) => (
            <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)} aria-current={tab === id}>
              <span className="tab-ic">
                <Icon name={icon} />
                {id === 'likes' && admirers.length > 0 && <i>{admirers.length}</i>}
              </span>
              {label}
            </button>
          ))}
        </nav>

        <AnimatePresence>
          {open && (
            <Detail
              key="detail"
              p={open}
              onClose={() => setOpen(null)}
              onAct={state.swipes[open.id] ? undefined : (d) => { if (allowed(d)) { act(open, d); setOpen(null) } }}
            />
          )}
          {chat && <Chat key="chat" p={byId(chat)} msgs={state.chats[chat] ?? []} onSend={(t) => send(chat, t)} onBack={() => setChat(null)} />}
          {paywall && <Paywall key="pay" reason={paywall} plan={state.plan} onClose={() => setPaywall(null)} onPick={(p) => { setState((s) => ({ ...s, plan: p })); setPaywall(null); setToast(`You're on ${p === 'plus' ? 'Plus' : 'Gold'}`) }} />}
          {matched && <MatchModal key="match" me={me} p={matched} onClose={() => setMatched(null)} onChat={() => { setChat(matched.id); setMatched(null); setTab('chats') }} />}
          {toast && (
            <motion.div key="toast" className="toast" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}>
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="stage">
      <div className="phone">{children}</div>
    </div>
  )
}

function Chat({ p, msgs, onSend, onBack }: { p: Profile; msgs: { from: 'me' | 'them'; text: string }[]; onSend: (t: string) => void; onBack: () => void }) {
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)
  const waiting = msgs.length > 0 && msgs[msgs.length - 1].from === 'me'
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [msgs.length, waiting])
  return (
    <motion.div className="sheet chat" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
      <header className="chat-head">
        <button className="icon-btn" onClick={onBack} aria-label="Back to matches"><Icon name="back" /></button>
        <Portrait look={p.look} />
        <b>{p.name}</b> <Verified />
      </header>
      <div className="chat-body">
        <p className="chat-note">You matched with {p.name}. {p.prompts[0].q.toLowerCase().startsWith('a ') ? 'Ask about their Sunday.' : 'Their prompt is a good place to start.'}</p>
        {msgs.map((m, i) => (
          <motion.p key={i} className={`bubble ${m.from}`} initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
            {m.text}
          </motion.p>
        ))}
        {waiting && <p className="bubble them typing"><i /><i /><i /></p>}
        <div ref={end} />
      </div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onSend(text.trim()); setText('') } }}>
        <input id="chat-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={`Message ${p.name}`} autoComplete="off" />
        <button className="round small like" aria-label="Send" disabled={!text.trim()}><Icon name="send" size={18} /></button>
      </form>
    </motion.div>
  )
}
