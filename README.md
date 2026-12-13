# LawSaab Arc: level up for the Delhi APP exam (made by Akash Sync Agent)

Free daily law reels and memory games for the **UPSC Recruitment Test for Assistant Public Prosecutor, Directorate of Prosecution, GNCTD** (Advt. No. 11/2026, 140 posts; test on 9 Jan 2027, per UPSC's Addendum Notice of 28 Oct 2026).

> **Unofficial. Not legal advice.** Not affiliated with UPSC or GNCTD. Questions are original and AI-assisted, **not past papers**. Verify everything against the Bare Acts on [India Code](https://www.indiacode.nic.in/) and [UPSC's notices](https://www.upsc.gov.in/recruitment-tests/notice/).

This app merges the earlier AI Studio portal and Delhi-APP-Exam-Prep into one.

## Features
- **Law Reels feed:** full-screen vertical cards (MCQs, thresholds, old code → new Sanhita, rule cards), answered before the reveal, with instant feedback and a Bare Act link.
- **Spaced repetition:** missed cards come back tomorrow, known ones after 3, 7, 16 and 35 days. "Cards due" sits on the home screen.
- **Games:** Match-Up (memory pairs), Speed Recall (60 s), Spot the Wrong Provision (true/false), Daily Boss (weak topics, UPSC ⅓ marking), Mock Paper (timed, ⅓ negative marking).
- **Syllabus:** the 15 Acts from the UPSC addendum (28 Oct 2026, official PDF linked in the app) with tick-off, each linked to its India Code page;, unit notes, Listen (browser text-to-speech) and a filterable threshold matrix.
- **Motivation:** XP, levels, combos, lucky cards, a daily chest, a streak with one freeze, badges, a weekly ring, a shareable streak image (no personal data) and a gentle break prompt after about 20 minutes.
- **My Progress:** XP, level, streaks, accuracy per Act, weak topics, mastered and due cards, a 14-day chart (ECharts), and export/import of progress as a JSON file (validated).
- **Themes:** Courtroom Classic, Power-Up, Glam and Focus (calm, no particles). Saved locally, with the same content and progress.
- **Read-aloud:** a speaker on every card, game prompt, mock question and syllabus note, using the browser's own voice (Web Speech API). Optional auto-read, a voice picker and 0.8–1.2× speed live in Settings. Hidden if the browser has no speech.
- **PWA:** installable and offline after the first visit, with an opt-in daily reminder or a calendar (.ics) reminder.
- **Privacy:** No account, no cookies. We count anonymous visits (Vercel Web Analytics, cookieless, screen names only) to improve the app; your progress stays on your device. No login, no Google Sheet sync, no server storage of progress, no push subscriptions. See `#/privacy`.
- **Optional exam-update emails (off by default):** email only, unticked consent box, double opt-in through Buttondown, and one-click unsubscribe that deletes the record. Enable by setting `EXAM_UPDATES_ENABLED=true`, `BUTTONDOWN_API_KEY`, `VITE_EXAM_UPDATES=on` and `VITE_PRIVACY_CONTACT` in Vercel (see `.env.example`).
- **Exam picker (`#/exams`):** Delhi APP is the only active exam. The rest are "Coming soon" cards with generic wording only; add exam facts only for an officially notified exam, with a source link.
- **Unlock the next exam (off by default):** a live X/100 vote bar. It needs a free Upstash Redis (or Vercel KV) store and four server variables plus `VITE_UNLOCK_COUNTER=on` (see `.env.example`). Until then it shows no number. The count starts at a real 0, with no seed. One vote per person is best effort: a flag in the browser plus a per-network limit of 3 per 24 h using a salted SHA-256 hash that expires after 24 h (raw IPs are never stored).
- **Exam-pack importer (owner tool, hidden unless `VITE_OWNER_TOOLS=on`, on `#/exams`):** paste the 3-pass Gemini research JSON (or the merged pack). It validates in the browser (4 options, answer 0 to 3, heads match the syllabus, https source on every item, no duplicates), maps to the shapes in `src/data/content.json` and offers a download. Packs are labelled "AI-assisted, not reviewed by a lawyer"; nothing is stored or published automatically.
- **No account, no server.** Progress lives in the browser's localStorage. "Explain deeper" uses the student's **own** Gemini key, stored only in their browser and sent only to Google.

## Data notes
- **Hidden syllabus cards (20):** the Syllabus shows a section card only when the unit notes have text for it. 20 of the 188 key sections have none yet and are hidden, not shown empty: cp-u4 s.104-114 and s.132; cp-u5 s.258; cp-u6 s.69A; cp-u7 s.2(c) and s.20; cp-u9 s.7, 11, 13 and 14; cp-u10 s.9, 17 and 19; cp-u11 s.2(1)(u) and s.43; cp-u12 s.4C; cp-u13 s.2; cp-u16 s.148, 172 and 182. In dev (`npm run dev`) the browser console logs the count and the list; a test pins it at 20, so adding notes means updating this list.
- **Answer positions:** MCQ options are stored in a fixed, seeded shuffle so the correct letter is spread A to D (52/52/51/51 of 206). A test fails if any letter goes above 35%.

## Develop
```bash
npm i
npm run dev      # local
npm test         # unit tests (spaced repetition, streak, XP)
npm run lint
npm run build
```
Static site: Vercel serves `dist/`. Security headers and the CSP are in `vercel.json`. No environment variables are needed for the core app.

Made by **Akash Sync Agent**.
