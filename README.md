# Delhi APP Arena by Akash Sync Agent

Free daily law reels and memory games for the **UPSC Recruitment Test for Assistant Public Prosecutor, Directorate of Prosecution, GNCTD** (Advt. No. 11/2026, 140 posts; test on 9 Jan 2027, per UPSC's Addendum Notice of 28 Oct 2026).

> **Unofficial. Not legal advice.** Not affiliated with UPSC or GNCTD. Questions are original and AI-assisted, **not past papers**. Verify everything against the Bare Acts on [India Code](https://www.indiacode.nic.in/) and [UPSC's notices](https://upsc.gov.in/recruitment/recruitment-test/notices).

This app merges the earlier AI Studio portal and Delhi-APP-Exam-Prep into one.

## Features
- **Law Reels feed:** full-screen vertical cards (MCQs, thresholds, old code → new Sanhita, rule cards), answered before the reveal, with instant feedback and a Bare Act link.
- **Spaced repetition:** missed cards come back tomorrow, known ones after 3, 7, 16 and 35 days. "Cards due" sits on the home screen.
- **Games:** Match-Up (memory pairs), Speed Recall (60 s), Spot the Wrong Provision (true/false), Daily Boss (weak topics, UPSC ⅓ marking), Mock Paper (timed, ⅓ negative marking).
- **Syllabus:** the 15 Acts from the UPSC addendum with tick-off, unit notes, Listen (browser text-to-speech) and a filterable threshold matrix.
- **Motivation:** XP, levels, combos, lucky cards, a daily chest, a streak with one freeze, badges, a weekly ring, a shareable streak image (no personal data) and a gentle break prompt after about 20 minutes.
- **PWA:** installable and offline after the first visit, with an opt-in daily reminder or a calendar (.ics) reminder.
- **No account, no server.** Progress lives in the browser's localStorage. "Explain deeper" uses the student's **own** Gemini key, stored only in their browser and sent only to Google.

## Develop
```bash
npm i
npm run dev      # local
npm test         # unit tests (spaced repetition, streak, XP)
npm run lint
npm run build
```
Static site: Vercel serves `dist/`. Security headers and the CSP are in `vercel.json`. No environment variables are needed.

Built by **Akash Sync Agent**.
