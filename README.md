# LooksMatch

A swipe dating app where everyone is shown to people who are realistically likely to like them back.

Each account has a hidden score. The deck only contains profiles whose score sits close to yours. Nobody ever sees a score, their own or anyone else's.

## What is in this repository

| Path | What it is |
| --- | --- |
| `app/` | The clickable preview: React + TypeScript + Vite, runs in any browser, phone-sized layout |
| `docs/PLAN.md` | Research, product plan, face-analysis design, subscriptions, legal and App Store risks, roadmap |

## Run the preview

```bash
cd app
npm install
npm run dev          # open the printed URL, ideally at phone width
npm run build:single # one self-contained HTML file in app/dist-single/
```

## What works in the preview

- Sign-up: name and birthday (18+ gate), who you want to meet, photo upload, selfie verification with camera or upload, a prompt, interests
- Swipe deck: drag left, right or up, or use the buttons; tap a card to flip through photos; open the full profile
- Pool matching: the deck is filtered to profiles near your hidden score (`app/src/lib/matching.ts`)
- Matches, the match animation, and chat
- Likes You (blurred until Gold), daily like limit, Rewind, Super Like, Boost
- Plus and Gold subscription screen with 1, 3 and 6 month pricing
- Light and dark themes

## What is simulated

- **Face scoring.** `app/src/lib/faceScore.ts` is a stand-in that returns a stable number from the image bytes. It does not look at the face. The real model plugs in behind the same interface; see `docs/PLAN.md`.
- **Verification.** The three checks (face found, live person, matches photos) are animated, not real.
- **Other people.** The 60 profiles are generated, with illustrated portraits. Replies in chat are canned.
- **Payments.** Choosing a plan switches it on without charging anything.
- **Storage.** Everything lives in the browser's local storage. There is no server yet.
