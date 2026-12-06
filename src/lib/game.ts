// Pure gamification rules: XP, levels, combos, streak with freeze, badges.
export const levelFromXP = (xp: number) => Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2) // L1 0, L2 100, L3 300, L4 600 …
export const xpForLevel = (lvl: number) => 50 * lvl * (lvl - 1)
export const comboMultiplier = (combo: number) => (combo >= 10 ? 3 : combo >= 5 ? 2 : combo >= 3 ? 1.5 : 1)
export const BASE_XP = 10
export function xpForAnswer(correct: boolean, combo: number, lucky: boolean) {
  if (!correct) return 2 // effort still counts a little
  return Math.round(BASE_XP * comboMultiplier(combo) * (lucky ? 2 : 1))
}

export type Streak = { count: number; best: number; lastDay: string | null; freezes: number }
export const dayKey = (t = Date.now()) => new Date(t).toLocaleDateString('en-CA')
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000)

/** Call when the learner completes activity today. One freeze covers one missed day. */
export function touchStreak(s: Streak, today = dayKey()): { s: Streak; usedFreeze: boolean } {
  if (s.lastDay === today) return { s, usedFreeze: false }
  let count = 1; let usedFreeze = false; let freezes = s.freezes
  if (s.lastDay) {
    const gap = daysBetween(s.lastDay, today)
    if (gap === 1) count = s.count + 1
    else if (gap === 2 && freezes > 0) { count = s.count + 1; freezes -= 1; usedFreeze = true }
  }
  if (count > 0 && count % 7 === 0) freezes = Math.min(1, freezes + 1) // earn back the freeze every 7 days
  return { s: { count, best: Math.max(s.best, count), lastDay: today, freezes }, usedFreeze }
}
/** Streak as displayed: 0 if the learner has already missed more than a freeze can cover. */
export function liveStreak(s: Streak, today = dayKey()) {
  if (!s.lastDay) return 0
  const gap = daysBetween(s.lastDay, today)
  return gap <= 1 || (gap === 2 && s.freezes > 0) ? s.count : 0
}

export type Stats = { answered: number; correct: number; bestCombo: number; bossWins: number; perfectMatch: number; acts: string[]; streak: number; mastered: number; level: number }
export const BADGES: { id: string; name: string; desc: string; test: (s: Stats) => boolean }[] = [
  { id: 'first', name: 'First Brief', desc: 'Answer your first card', test: s => s.answered >= 1 },
  { id: 'combo5', name: 'On a Roll', desc: '5 correct in a row', test: s => s.bestCombo >= 5 },
  { id: 'combo10', name: 'Unbroken', desc: '10 correct in a row', test: s => s.bestCombo >= 10 },
  { id: 'streak3', name: 'Three Hearings', desc: '3-day streak', test: s => s.streak >= 3 },
  { id: 'streak7', name: 'Week in Court', desc: '7-day streak', test: s => s.streak >= 7 },
  { id: 'cards100', name: 'Century', desc: 'Answer 100 cards', test: s => s.answered >= 100 },
  { id: 'acts8', name: 'Wide Brief', desc: 'Practise 8 different Acts', test: s => s.acts.length >= 8 },
  { id: 'boss', name: 'Boss Defeated', desc: 'Beat a daily boss', test: s => s.bossWins >= 1 },
  { id: 'match', name: 'Perfect Pairs', desc: 'Finish Match-Up with no misses', test: s => s.perfectMatch >= 1 },
  { id: 'master20', name: 'Long Memory', desc: '20 cards mastered (box 4+)', test: s => s.mastered >= 20 },
  { id: 'lvl5', name: 'Senior Counsel', desc: 'Reach level 5', test: s => s.level >= 5 },
]
export const earnedBadges = (s: Stats) => BADGES.filter(b => b.test(s)).map(b => b.id)
