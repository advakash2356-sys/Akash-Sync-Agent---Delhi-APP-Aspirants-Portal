# DESIGN.md: LawSaab Arc (made by Akash Sync Agent)

## Concept (3 lines)
- **Subject:** a daily memory habit for advocates preparing for the UPSC Recruitment Test for Assistant Public Prosecutor, GNCTD (9 Jan 2027).
- **Emotion:** the pull of a reels feed, used for recall instead of scrolling: quick wins, then quiet focus. Trust and authority stay, so it still looks like law.
- **Signature visual:** a lamplit courtroom hero (slow Ken Burns) behind huge Fraunces display type, "Law reels *that stick.*", then full-screen vertical cards in ink, parchment and one brass accent.

## Tokens
| Token | Value | Use |
|---|---|---|
| ink / ink-2 / ink-3 | #0f0d0b / #1b1713 / #27211b | dark background and surfaces (dark is the default) |
| parchment / paper | #f4eee2 / #fbf8f2 | text on dark, light-mode background |
| brass | #d4a24c | the single hot accent (8:1 on ink) |
| brass-deep | #7a4f0e | accent text on light (6.4:1 on paper) |
| win / miss | #34d399 / #fb7185 | answer feedback only |
| display | Fraunces Variable (OFL, self-hosted) | headlines, numbers |
| sans | Inter Variable (OFL, self-hosted) | UI and body |
| label | 11px, uppercase, 0.2em tracking | eyebrow labels |

## Learning design (the core goal is retention)
- **Active recall:** every card asks before it shows. Rule cards say "recall it first, then reveal" and the learner grades themselves.
- **Spaced repetition:** a Leitner schedule (0, 1, 3, 7, 16, 35 days), saved in localStorage. A wrong answer drops the card back to box 1, so it returns tomorrow.
- **Interleaving:** the feed and games rotate across Acts round-robin, so two cards in a row rarely come from the same Act.
- **Instant feedback:** right or wrong, an explanation, a memory hook, the examiner's trap, the reference, and a link to the Bare Act on India Code.
- **Weak-topic targeting:** Speed Recall and the Daily Boss rank Acts by accuracy, weakest first.

## Habit loop (healthy by design)
- Zero friction: launch opens the feed, with one tap to the first card. No account; optional Gemini key only.
- Rewards: XP with combo multipliers (×1.5 at 3, ×2 at 5, ×3 at 10), lucky cards (about 1 in 12, 2× XP), a daily chest after 5 cards (random 20–60 XP), and level-up confetti.
- Return hooks: a streak with one freeze (earned back every 7 days), "X cards due", a weekly ring, an installable PWA, an opt-in reminder (Periodic Background Sync) and a calendar (.ics) fallback.
- Guardrails: no fake urgency, no countdown pressure in the feed, no loss-framing copy, sound off by default, and a single "great session, take a break" prompt after about 20 minutes of use.

## Themes
Only CSS tokens, icons and animation intensity change (`data-theme` on `<html>`): **Courtroom Classic** (default, ink and brass), **Power-Up** (navy with electric-cyan glow), **Glam** (plum and pastel pink with sparkle on lucky cards) and **Focus** (grey and sage, no animations or confetti). Offered once on the welcome card and changeable in You. All original, with no trademarked names or likenesses.

## Accessibility and performance
WCAG AA contrast in both themes, a brass focus ring, Escape closes dialogs and returns focus, 44px touch targets, `prefers-reduced-motion` turns off every animation and the confetti, and `lang="en-IN"`. Routes are code-split; the 3D/WebGL scenes from the old scaffold were removed, which keeps the first load small.
