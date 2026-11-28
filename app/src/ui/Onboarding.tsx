import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ALL_INTERESTS, PROMPT_QUESTIONS, randomLook } from '../data/profiles'
import { demoAnalyzer, fileToDataUrl } from '../lib/faceScore'
import type { Gender, Me, Seeking } from '../lib/types'
import { Icon, Portrait, Wordmark } from './bits'

const STEPS = ['name', 'who', 'photos', 'verify', 'prompt', 'interests'] as const

function ageFrom(dob: string) {
  const d = new Date(dob)
  if (Number.isNaN(d.getTime())) return 0
  const now = new Date()
  let a = now.getFullYear() - d.getFullYear()
  if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) a--
  return a
}

export function Onboarding({ onDone, onExit }: { onDone: (me: Me) => void; onExit: () => void }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [dd, setDd] = useState('')
  const [mm, setMm] = useState('')
  const [yy, setYy] = useState('')
  const dob = yy.length === 4 && dd && mm ? `${yy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}` : ''
  const [gender, setGender] = useState<Gender | null>(null)
  const [seeking, setSeeking] = useState<Seeking | null>(null)
  const [photos, setPhotos] = useState<string[]>([])
  const [seed] = useState(() => Date.now())
  const look = useMemo(() => randomLook(gender ?? 'nonbinary', seed), [gender, seed])
  const [useDemo, setUseDemo] = useState(false)
  const [selfie, setSelfie] = useState<string | null>(null)
  const [consent, setConsent] = useState(false)
  const [checks, setChecks] = useState(-1)
  const [score, setScore] = useState<number | null>(null)
  const [q, setQ] = useState(PROMPT_QUESTIONS[0])
  const [a, setA] = useState('')
  const [interests, setInterests] = useState<string[]>([])
  const [building, setBuilding] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const selfieRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)

  const validDate = !!dob && +mm >= 1 && +mm <= 12 && +dd >= 1 && +dd <= 31 && new Date(dob).getDate() === +dd
  const age = validDate ? ageFrom(dob) : dob ? 999 : 0
  const key = STEPS[step]
  const ok = {
    name: name.trim().length >= 2 && age >= 18 && age <= 100,
    who: !!gender && !!seeking,
    photos: photos.length > 0 || useDemo,
    verify: checks >= 3,
    prompt: a.trim().length >= 3,
    interests: interests.length >= 3,
  }[key]

  useEffect(() => {
    if (stream && videoRef.current) videoRef.current.srcObject = stream
    return () => stream?.getTracks().forEach((t) => t.stop())
  }, [stream])

  const addPhoto = async (f?: File) => {
    if (!f) return
    try {
      setPhotos([...photos, await fileToDataUrl(f)].slice(0, 4))
      setUseDemo(false)
      setError('')
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const runChecks = async (img: string | null) => {
    setSelfie(img)
    stream?.getTracks().forEach((t) => t.stop())
    setStream(null)
    setChecks(0)
    const res = await demoAnalyzer.analyze(img, photos)
    for (let i = 1; i <= 3; i++) {
      await new Promise((r) => setTimeout(r, 850))
      setChecks(i)
    }
    setScore(res.score)
  }

  const openCamera = async () => {
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }))
    } catch {
      selfieRef.current?.click()
    }
  }

  const snap = () => {
    const v = videoRef.current
    if (!v) return
    const c = document.createElement('canvas')
    c.width = 480
    c.height = Math.round((v.videoHeight / v.videoWidth) * 480) || 640
    c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height)
    runChecks(c.toDataURL('image/jpeg', 0.8))
  }

  const next = () => {
    if (!ok) return
    if (step < STEPS.length - 1) return setStep(step + 1)
    setBuilding(true)
    setTimeout(
      () =>
        onDone({
          name: name.trim(),
          age,
          gender: gender!,
          seeking: seeking!,
          photos,
          look,
          bio: '',
          prompts: [{ q, a: a.trim() }],
          interests,
          verified: true,
          s: score ?? 50,
        }),
      2600,
    )
  }

  if (building)
    return (
      <div className="screen building">
        <div className="orbit">
          <i />
          <i />
        </div>
        <h1>Finding your people</h1>
        <p>Lining up profiles near you, {name.trim()}.</p>
      </div>
    )

  return (
    <div className="screen onboarding">
      <header className="ob-head">
        <button className="icon-btn" onClick={() => (step ? setStep(step - 1) : onExit())} aria-label="Back">
          <Icon name="back" />
        </button>
        <div className="progress" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={STEPS.length}>
          <motion.i animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 26 }} />
        </div>
        <Wordmark />
      </header>

      <AnimatePresence mode="wait">
        <motion.section key={key} className="ob-body" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.22 }}>
          {key === 'name' && (
            <>
              <h1>First, the basics</h1>
              <p className="lede">Your first name is what people see. Your birthday only shows as an age.</p>
              <label className="field" htmlFor="ob-name">
                First name
                <input id="ob-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex" autoComplete="given-name" maxLength={20} />
              </label>
              <div className="field" role="group" aria-label="Birthday">
                Birthday
                <div className="dob">
                  <input id="ob-dd" value={dd} onChange={(e) => setDd(e.target.value.replace(/\D/g, '').slice(0, 2))} placeholder="DD" inputMode="numeric" autoComplete="bday-day" aria-label="Day" />
                  <input id="ob-mm" value={mm} onChange={(e) => setMm(e.target.value.replace(/\D/g, '').slice(0, 2))} placeholder="MM" inputMode="numeric" autoComplete="bday-month" aria-label="Month" />
                  <input id="ob-yy" value={yy} onChange={(e) => setYy(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="YYYY" inputMode="numeric" autoComplete="bday-year" aria-label="Year" />
                </div>
              </div>
              {dob && (age < 18 || age > 100) && <p className="error">{age > 100 || !validDate ? 'Check that date.' : 'You need to be 18 or over to use LooksMatch.'}</p>}
            </>
          )}

          {key === 'who' && (
            <>
              <h1>Who are you here to meet?</h1>
              <p className="lede">You can change this any time in settings.</p>
              <h3>I am a</h3>
              <div className="choices">
                {(['woman', 'man', 'nonbinary'] as Gender[]).map((g) => (
                  <button key={g} className={`choice ${gender === g ? 'on' : ''}`} onClick={() => setGender(g)}>
                    {g === 'nonbinary' ? 'Non-binary' : g[0].toUpperCase() + g.slice(1)}
                  </button>
                ))}
              </div>
              <h3>Show me</h3>
              <div className="choices">
                {(['women', 'men', 'everyone'] as Seeking[]).map((s) => (
                  <button key={s} className={`choice ${seeking === s ? 'on' : ''}`} onClick={() => setSeeking(s)}>
                    {s[0].toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </>
          )}

          {key === 'photos' && (
            <>
              <h1>Add your photos</h1>
              <p className="lede">Lead with a clear photo of your face. No sunglasses, no group shots for the first one.</p>
              <div className="photo-grid">
                {[0, 1, 2, 3].map((i) =>
                  photos[i] ? (
                    <div key={i} className="photo-slot filled">
                      <img src={photos[i]} alt={`Your photo ${i + 1}`} />
                      <button onClick={() => setPhotos(photos.filter((_, j) => j !== i))} aria-label="Remove photo">
                        <Icon name="x" size={14} />
                      </button>
                    </div>
                  ) : i === 0 && useDemo ? (
                    <div key={i} className="photo-slot filled">
                      <Portrait look={look} />
                    </div>
                  ) : (
                    <button key={i} className="photo-slot" onClick={() => fileRef.current?.click()} aria-label="Add a photo">
                      <Icon name="plus" />
                    </button>
                  ),
                )}
              </div>
              <input ref={fileRef} id="ob-photo" type="file" accept="image/*" hidden onChange={(e) => { addPhoto(e.target.files?.[0]); e.target.value = '' }} />
              {error && <p className="error">{error}</p>}
              {!photos.length && (
                <button className="link" onClick={() => setUseDemo(true)}>
                  Just looking around? Use a placeholder picture
                </button>
              )}
            </>
          )}

          {key === 'verify' && (
            <>
              <h1>Prove it's really you</h1>
              <p className="lede">One quick selfie. Every profile on LooksMatch is checked the same way, so you only ever meet real people.</p>
              <div className={`scan ${checks >= 0 && checks < 3 ? 'scanning' : ''} ${checks >= 3 ? 'done' : ''}`}>
                {stream ? <video ref={videoRef} autoPlay playsInline muted /> : selfie ? <img src={selfie} alt="Your selfie" /> : <Portrait look={look} variant={1} />}
                <span className="scan-line" />
                {checks >= 3 && (
                  <motion.span className="scan-ok" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 16 }}>
                    <Icon name="check" size={30} />
                  </motion.span>
                )}
              </div>
              {checks < 0 ? (
                <>
                  <label className="consent" htmlFor="ob-consent">
                    <input id="ob-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                    <span>I agree to LooksMatch analysing my selfie and photos to verify my identity and to choose which profiles I'm shown. The selfie is deleted after the check.</span>
                  </label>
                  {stream ? (
                    <button className="btn primary" onClick={snap}>Take selfie</button>
                  ) : (
                    <button className="btn primary" disabled={!consent} onClick={openCamera}>
                      <Icon name="camera" size={20} /> Open camera
                    </button>
                  )}
                  <button className="link" disabled={!consent} onClick={() => (useDemo ? runChecks(null) : selfieRef.current?.click())}>
                    {useDemo ? 'Continue with the placeholder' : 'Upload a selfie instead'}
                  </button>
                  <input ref={selfieRef} id="ob-selfie" type="file" accept="image/*" capture="user" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) runChecks(await fileToDataUrl(f, 480)) }} />
                </>
              ) : (
                <ul className="checks">
                  {['Face found', 'Live person', 'Matches your photos'].map((t, i) => (
                    <li key={t} className={checks > i ? 'ok' : checks === i ? 'busy' : ''}>
                      <span>{checks > i && <Icon name="check" size={14} />}</span> {t}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {key === 'prompt' && (
            <>
              <h1>Give them something to reply to</h1>
              <p className="lede">Profiles with a prompt get far more first messages than photos alone.</p>
              <div className="chips scroll">
                {PROMPT_QUESTIONS.slice(0, 6).map((p) => (
                  <button key={p} className={`chip ${q === p ? 'on' : ''}`} onClick={() => setQ(p)}>
                    {p}
                  </button>
                ))}
              </div>
              <label className="prompt-card" htmlFor="ob-answer">
                <span>{q}</span>
                <textarea id="ob-answer" value={a} onChange={(e) => setA(e.target.value)} placeholder="Your answer" maxLength={140} rows={3} />
                <small>{a.length}/140</small>
              </label>
            </>
          )}

          {key === 'interests' && (
            <>
              <h1>What are you into?</h1>
              <p className="lede">Pick at least three. They show on your profile.</p>
              <div className="chips">
                {ALL_INTERESTS.map((t) => {
                  const on = interests.includes(t)
                  return (
                    <button key={t} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => setInterests(on ? interests.filter((x) => x !== t) : interests.length < 6 ? [...interests, t] : interests)}>
                      {t}
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </motion.section>
      </AnimatePresence>

      <footer className="ob-foot">
        <button className="btn primary" disabled={!ok} onClick={next}>
          {step === STEPS.length - 1 ? 'Start matching' : 'Continue'}
        </button>
      </footer>
    </div>
  )
}
