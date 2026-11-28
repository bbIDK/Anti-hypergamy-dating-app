# LooksMatch: research and plan

November 2026

## 1. The idea in one paragraph

On swipe apps most likes go to a small share of profiles, so most people get very few matches and the popular few are flooded. LooksMatch shows each person only to people at a similar level, so a like is far more likely to be returned. The score that decides this is hidden from everyone.

## 2. Is it a good idea?

**What is strong about it**

- The problem is real and widely felt. Low match rates are the main reason people quit swipe apps.
- It is a clear, one-sentence difference from Tinder and Hinge. Apple rejects dating apps that look like copies (guideline 4.3), so a real difference matters.
- Matching people at a similar level is not new science. Tinder ran an Elo-style desirability score for years and Hinge's "Most Compatible" uses a stable-matching approach. Nobody has made it the whole product.

**What will make or break it**

1. **Liquidity.** Splitting users into pools makes each pool smaller. A city with 2,000 users split into bands leaves a few hundred per band, per gender, per age range. Launch one city at a time and keep bands wide until density allows narrowing them.
2. **A face score from a photo is a weak signal.** Published models agree with average human ratings fairly well on clean studio-style photos, but accuracy drops on real selfies, lighting, angle and across ethnic groups. Used alone it will misplace a lot of people. Section 4 covers the fix: use the photo score only as a starting guess and let real swipe behaviour correct it.
3. **Law.** Scoring a face is processing biometric data. That needs explicit consent in the UK and EU (GDPR Article 9) and in Illinois (BIPA, with statutory damages per person). The EU AI Act also regulates biometric categorisation. You cannot hide that faces are analysed; you can keep the score itself private. The preview has a consent tick on the selfie step for this reason.
4. **App Store review.** Apple's guideline 1.1 bars content that is "just plain creepy" and reviewers ask where facial data goes. Position the feature as verification plus "better matches", never as a rating. Do not ship "your score" or "how to improve" screens in the dating app; they also invite the worst press.
5. **Perception.** "The app that rates your face" is the headline to avoid. "The app where your likes actually get returned" is the one to earn.

**Verdict.** Worth building as a focused test, not yet a Tinder killer. The cheapest proof is a single-city launch measuring one number: the share of right-swipes that become matches, against the low single digits typical for men on Tinder. If LooksMatch is several times higher, the pitch writes itself.

## 3. Product

Tinder's speed for browsing, Hinge's substance for the profile.

- **Deck** (Tinder side): full-bleed photo cards, swipe right/left/up, Rewind, Super Like, Boost.
- **Profile** (Hinge side): photos interleaved with prompt answers and interests, so there is something to reply to.
- **Verification is mandatory.** Every profile has the tick. This doubles as an anti-bot and anti-catfish feature, which is a selling point on its own.
- **Tabs:** Discover, Likes, Matches, Profile.
- **Brand:** black and white with a few gold accents, flat colour, no gradients. The mark is two equal circles meeting.
- **Copy rule:** the app never mentions ratings, leagues, tiers or levels. Tagline: "Dating on a level playing field."

## 4. Face analysis: how to build a good one

### What the good ones do

Facial beauty prediction is an established research task. The standard pipeline is:

1. Detect and align the face (MediaPipe Face Landmarker or RetinaFace).
2. Reject bad input: no face, several faces, sunglasses, heavy blur, extreme angle.
3. Pass the aligned crop through a pretrained face network (ResNet/ConvNeXt/ViT backbone, or face-recognition embeddings such as ArcFace) with a small regression head.
4. Train the head against averaged human ratings.

### Data

| Dataset | Size | Notes | Commercial use |
| --- | --- | --- | --- |
| SCUT-FBP5500 | 5,500 faces, 60 raters each | The standard benchmark. Asian and Caucasian faces only | **No.** Research only; contact authors |
| MEBeauty | about 2,500 faces | Multi-ethnic, in-the-wild photos | Research terms; check before use |
| Chicago Face Database | about 600 faces | Studio photos with attractiveness norms | Research only |

The public datasets are all research-licensed and small. **A commercial app cannot ship a model trained on them.** They are useful for prototyping and benchmarking only.

### The plan that actually works

The most accurate attractiveness signal a dating app has is its own swipe data. Thousands of real people judging each profile beats any model trained on 5,500 studio faces.

1. **Cold start (day one).** A photo model gives each new user a rough starting score. Options: license a commercial face-attribute API, or train on data you have the rights to (paid raters scoring consented photos). Keep the band wide because this number is noisy.
2. **Behavioural score (from the first swipe).** Update each user's score Elo-style: a like from someone above you moves you up more than a like from someone below. `app/src/lib/matching.ts` already contains this update. After roughly 50 to 100 swipes received, the behavioural score should outweigh the photo prior.
3. **Your own model (after launch).** Once there are tens of thousands of consented photos with behavioural scores, train the photo model on your own data. This is the "thousands and thousands of faces" advantage, and it belongs to you.
4. **Bias checks.** Test score distributions by ethnicity, age and gender before launch and on every model update. Score within gender and broad age group so nobody is penalised for being 45.
5. **Run it server-side.** The score must never reach the phone, or people will extract it.

### Verification

Use a specialist vendor for liveness and selfie-to-photo matching (AWS Rekognition Face Liveness, Persona, Veriff, Onfido). Do not build this. Delete the selfie after the check and keep only the pass/fail result.

## 5. Subscriptions

Market reference, Match Group Q3 2026: Tinder earns about $21 per paying user per month, Hinge about $30. Tinder Plus and Gold list at roughly $25 and $35 a month in the US.

Launch priced under both:

| | Free | Plus | Gold |
| --- | --- | --- | --- |
| 1 month | | £9.99 | £19.99 |
| 3 months (per month) | | £6.66 | £13.33 |
| 6 months (per month) | | £4.99 | £9.99 |
| Likes per day | 30 | Unlimited | Unlimited |
| Rewind | | Yes | Yes |
| Super Likes | 1 a day | 5 a week | 5 a week |
| See who likes you | | | Yes |
| Boost | Buy singly | Buy singly | 1 a month |
| Likes seen first | | | Yes |

**One rule: money never buys a different pool.** If paying moves you into a "better" band, the whole promise collapses. Paid features change volume, visibility inside your pool, and convenience only.

Apple and Google take 15% of subscription revenue under their small-business programmes (under $1M a year), 30% above that in the first year of each subscription.

## 6. Technical roadmap

**Now: preview (this repository).** React + TypeScript web app with local data. Good for testing the flow and showing people.

**Next: real MVP, roughly 8 to 12 weeks for a small team**

- Mobile app: React Native with Expo. One codebase for iPhone and Android, and most of the preview's logic and design carries over.
- Backend: Supabase or Firebase (auth, Postgres, storage, realtime chat) plus a small scoring service.
- Phone-number sign-in, real photo storage, push notifications.
- Verification vendor integration.
- Scoring service: photo prior plus Elo updates, with per-city band sizing.
- Payments: RevenueCat over Apple and Google in-app purchases.
- Safety: report and block, photo moderation, an admin tool. Apple requires these for dating apps.
- Privacy policy, terms, consent records, data deletion.

**Before the App Store**

- Apple Developer ($99 a year) and Google Play ($25 once) accounts.
- 17+ age rating and an age gate.
- A legal review of the biometric consent flow for the launch country.
- A data protection impact assessment (required under UK GDPR for this kind of processing).

**Launch**

- One city, ideally a university city with dense, similar-age users.
- Target metric: match rate per right-swipe, and day-7 retention.

## 7. Open decisions

- **Name.** "LooksMatch" says the quiet part out loud. It is memorable and it will also draw the "app that rates your face" headline. Worth a trademark search and a think.
- **Improvement tips.** Left out of the dating app on purpose. If wanted, it is safer as a separate product.
- **Launch country.** UK is simpler than Illinois or the EU for biometric rules, though explicit consent is still required.

## Sources

- [SCUT-FBP5500 paper](https://arxiv.org/abs/1801.06345) and [dataset card](https://huggingface.co/MnLgt/scut-fbp5500) (research-only terms)
- [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Apple forum: facial data and third-party AI, guideline 5.1.1](https://developer.apple.com/forums/thread/826199)
- [Apple forum: dating apps and guideline 4.3](https://developer.apple.com/forums/thread/817037)
- [EU AI Act, recital 16: biometric categorisation](https://ai-act-service-desk.ec.europa.eu/en/ai-act/recital-16)
- [Match Group Q3 2026 results](https://www.globaldatinginsights.com/featured/match-group-q3-2026-results-hinge-growth-and-new-plans-for-tinder/)
- [Tinder, Hinge and Bumble entering 2026](https://www.datingnews.com/apps-and-sites/how-tinder-hinge-and-bumble-stack-up-entering-2026-with-grindr-gaining-ground/)

Details on MEBeauty, the Chicago Face Database, Tinder's former Elo score, BIPA and store commission rates are from general knowledge and were not re-checked in this pass. Confirm them before relying on them.
