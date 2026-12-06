import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { review, mastered, type SrsMap } from './srs'
import { touchStreak, dayKey, xpForAnswer, levelFromXP, earnedBadges, liveStreak, type Streak } from './game'

export const DAILY_GOAL = 5
export type Settings = { sound: boolean; haptics: boolean; dark: boolean; reminder: boolean }
export type Progress = {
  v: 1; xp: number; srs: SrsMap; streak: Streak; answered: number; correct: number; combo: number; bestCombo: number
  bossWins: number; bossDay: string | null; perfectMatch: number; acts: string[]; badges: string[]
  daily: { day: string; count: number; chest: boolean }; week: Record<string, number>; best: Record<string, number>; syllabus: string[]; settings: Settings
}
const KEY = 'asa-delhi-app-progress-v1'
const fresh = (): Progress => ({ v: 1, xp: 0, srs: {}, streak: { count: 0, best: 0, lastDay: null, freezes: 1 }, answered: 0, correct: 0, combo: 0, bestCombo: 0, bossWins: 0, bossDay: null, perfectMatch: 0, acts: [], badges: [], daily: { day: dayKey(), count: 0, chest: false }, week: {}, best: {}, syllabus: [], settings: { sound: false, haptics: true, dark: true, reminder: false } })
function load(): Progress { try { const s = localStorage.getItem(KEY); if (s) { const p = JSON.parse(s); if (p?.v === 1) return { ...fresh(), ...p, settings: { ...fresh().settings, ...p.settings } } } } catch { /* fall through */ } return fresh() }

export type AnswerResult = { xp: number; levelUp: number | null; badges: string[]; goalHit: boolean; usedFreeze: boolean; combo: number }
type Ctx = {
  p: Progress
  answer: (id: string, act: string, correct: boolean, opts?: { lucky?: boolean; noCombo?: boolean }) => AnswerResult
  bonus: (xp: number) => number | null
  update: (f: (p: Progress) => Progress) => void
  reset: () => void
}
const C = createContext<Ctx | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Progress>(load)
  const ref = useRef(p); ref.current = p
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* storage full or blocked */ } }, [p])
  const commit = useCallback((n: Progress) => { ref.current = n; setP(n) }, [])

  const answer = useCallback<Ctx['answer']>((id, act, correct, opts = {}) => {
    const o = ref.current; const today = dayKey()
    const combo = opts.noCombo ? o.combo : correct ? o.combo + 1 : 0
    const gained = xpForAnswer(correct, combo, !!opts.lucky)
    const { s: streak, usedFreeze } = touchStreak(o.streak, today)
    const daily = o.daily.day === today ? o.daily : { day: today, count: 0, chest: false }
    const n: Progress = { ...o, xp: o.xp + gained, srs: { ...o.srs, [id]: review(o.srs[id], correct) }, streak, answered: o.answered + 1, correct: o.correct + (correct ? 1 : 0), combo, bestCombo: Math.max(o.bestCombo, combo), acts: o.acts.includes(act) ? o.acts : [...o.acts, act], daily: { ...daily, count: daily.count + 1 }, week: { ...o.week, [today]: (o.week[today] ?? 0) + 1 } }
    const lvlBefore = levelFromXP(o.xp), lvlAfter = levelFromXP(n.xp)
    const all = earnedBadges({ answered: n.answered, correct: n.correct, bestCombo: n.bestCombo, bossWins: n.bossWins, perfectMatch: n.perfectMatch, acts: n.acts, streak: liveStreak(n.streak), mastered: mastered(n.srs), level: lvlAfter })
    const newBadges = all.filter(b => !o.badges.includes(b)); n.badges = [...o.badges, ...newBadges]
    commit(n)
    return { xp: gained, levelUp: lvlAfter > lvlBefore ? lvlAfter : null, badges: newBadges, goalHit: daily.count + 1 === DAILY_GOAL, usedFreeze, combo }
  }, [commit])
  const bonus = useCallback((xp: number) => { const o = ref.current; const n = { ...o, xp: o.xp + xp }; commit(n); const l = levelFromXP(n.xp); return l > levelFromXP(o.xp) ? l : null }, [commit])
  const update = useCallback((f: (p: Progress) => Progress) => {
    const n = f(ref.current)
    const all = earnedBadges({ answered: n.answered, correct: n.correct, bestCombo: n.bestCombo, bossWins: n.bossWins, perfectMatch: n.perfectMatch, acts: n.acts, streak: liveStreak(n.streak), mastered: mastered(n.srs), level: levelFromXP(n.xp) })
    commit({ ...n, badges: [...new Set([...n.badges, ...all])] })
  }, [commit])
  const reset = useCallback(() => commit(fresh()), [commit])
  const v = useMemo(() => ({ p, answer, bonus, update, reset }), [p, answer, bonus, update, reset])
  return <C.Provider value={v}>{children}</C.Provider>
}
// oxlint-disable-next-line react/only-export-components
export const useProgress = () => { const c = useContext(C); if (!c) throw new Error('ProgressProvider missing'); return c }
