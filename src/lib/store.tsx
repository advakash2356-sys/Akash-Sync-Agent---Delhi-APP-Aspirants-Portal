import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { QUESTIONS, THRESHOLDS, MAPPINGS, FACTS } from '../content'
import { review, mastered, pruneStaleSrs, type SrsMap } from './srs'
import { touchStreak, dayKey, xpForAnswer, levelFromXP, earnedBadges, liveStreak, type Streak } from './game'

export const DAILY_GOAL = 5
export const MAX_XP = 1_000_000 // a restored backup can't claim more than this
export type Day = { n: number; c: number; xp: number }
export type Theme = 'classic' | 'power' | 'glam' | 'focus'
export const THEMES: Theme[] = ['classic', 'power', 'glam', 'focus']
export type Settings = { sound: boolean; haptics: boolean; dark: boolean; reminder: boolean; theme: Theme; autoRead: boolean; voiceName: string; speechRate: number }
export type Progress = {
  v: 1; xp: number; srs: SrsMap; streak: Streak; answered: number; correct: number; combo: number; bestCombo: number
  bossWins: number; bossDay: string | null; perfectMatch: number; acts: string[]; badges: string[]
  daily: { day: string; count: number; chest: boolean }; week: Record<string, number>; days: Record<string, Day>; best: Record<string, number>; syllabus: string[]; settings: Settings
}
const KEY = 'asa-delhi-app-progress-v1'
const fresh = (): Progress => ({ v: 1, xp: 0, srs: {}, streak: { count: 0, best: 0, lastDay: null, freezes: 1 }, answered: 0, correct: 0, combo: 0, bestCombo: 0, bossWins: 0, bossDay: null, perfectMatch: 0, acts: [], badges: [], daily: { day: dayKey(), count: 0, chest: false }, week: {}, days: {}, best: {}, syllabus: [], settings: { sound: false, haptics: true, dark: true, reminder: false, theme: 'classic', autoRead: false, voiceName: '', speechRate: 1 } })
export const knownCardIds = () => new Set([...QUESTIONS, ...THRESHOLDS, ...MAPPINGS, ...FACTS].map(x => x.id))
/** Merge a stored or imported snapshot and drop SRS entries for deleted cards. */
export function hydrateProgress(raw: Record<string, unknown>): Progress {
  const next = { ...fresh(), ...raw, settings: { ...fresh().settings, ...((raw.settings ?? {}) as Settings) } } as Progress
  next.srs = pruneStaleSrs(next.srs ?? {}, knownCardIds())
  return next
}
function load(): Progress { try { const s = localStorage.getItem(KEY); if (s) { const p = JSON.parse(s); if (p?.v === 1) return hydrateProgress(p) } } catch { /* fall through */ } return fresh() }

const bump = (d: Day | undefined, n: number, c: number, xp: number): Day => ({ n: (d?.n ?? 0) + n, c: (d?.c ?? 0) + c, xp: (d?.xp ?? 0) + xp })

/** Validate an imported backup. Returns a clean Progress or an error message. Unknown fields are dropped. */
export function parseBackup(text: string): Progress | string {
  if (text.length > 2_000_000) return 'That file is too large to be a progress backup.'
  let j: unknown; try { j = JSON.parse(text) } catch { return 'That file is not valid JSON.' }
  const root = (j && typeof j === 'object') ? j as Record<string, unknown> : null
  // Older exports used app: "lexup" or "akash-sync-delhi-app" (the id on main). Those files still import.
  const KNOWN_APPS = new Set(['lawsaab', 'lexup', 'akash-sync-delhi-app'])
  if (root && 'app' in root && !KNOWN_APPS.has(String(root.app))) return 'This is not a LawSaab Arc progress backup.'
  const o = (root && 'progress' in root ? root.progress : j) as Record<string, unknown>
  if (!o || o.v !== 1) return 'This is not a LawSaab Arc progress backup.'
  const num = (x: unknown, d = 0) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : d)
  const isDay = (k: string) => /^\d{4}-\d{2}-\d{2}$/.test(k)
  const f = fresh(); const rawSrs: Progress['srs'] = {}
  for (const [id, c] of Object.entries((o.srs ?? {}) as Record<string, Record<string, unknown>>)) if (/^[\w-]{1,40}$/.test(id) && c && typeof c === 'object') rawSrs[id] = { box: Math.min(5, num(c.box)), due: num(c.due), seen: num(c.seen), right: num(c.right), wrong: num(c.wrong), last: num(c.last) }
  const srs = pruneStaleSrs(rawSrs, knownCardIds())
  const rec = <T,>(x: unknown, m: (v: Record<string, unknown> | number) => T) => Object.fromEntries(Object.entries((x ?? {}) as Record<string, never>).filter(([k]) => isDay(k)).map(([k, v]) => [k, m(v)]))
  const s = (o.streak ?? {}) as Record<string, unknown>; const st = (o.settings ?? {}) as Record<string, unknown>
  const strs = (x: unknown) => (Array.isArray(x) ? x.filter(v => typeof v === 'string' && v.length < 40) : []) as string[]
  const bool = (x: unknown, d: boolean) => (typeof x === 'boolean' ? x : d)
  return { ...f, xp: Math.min(MAX_XP, num(o.xp)), srs, answered: num(o.answered), correct: num(o.correct), combo: 0, bestCombo: num(o.bestCombo), bossWins: num(o.bossWins), perfectMatch: num(o.perfectMatch), acts: strs(o.acts), badges: strs(o.badges), syllabus: strs(o.syllabus), best: { match: num((o.best as Record<string, unknown>)?.match, 999), speed: num((o.best as Record<string, unknown>)?.speed) },
    streak: { count: num(s.count), best: num(s.best), lastDay: typeof s.lastDay === 'string' && isDay(s.lastDay) ? s.lastDay : null, freezes: Math.min(1, num(s.freezes, 1)) },
    week: rec(o.week, v => num(v)), days: rec(o.days, v => ({ n: num((v as Record<string, unknown>).n), c: num((v as Record<string, unknown>).c), xp: num((v as Record<string, unknown>).xp) })),
    settings: { sound: bool(st.sound, false), haptics: bool(st.haptics, true), dark: bool(st.dark, true), reminder: false, theme: THEMES.includes(st.theme as Theme) ? st.theme as Theme : 'classic', autoRead: bool(st.autoRead, false), voiceName: typeof st.voiceName === 'string' && st.voiceName.length < 80 ? st.voiceName : '', speechRate: typeof st.speechRate === 'number' ? Math.min(1.2, Math.max(0.8, st.speechRate)) : 1 } }
}
export const exportBackup = (p: Progress) => JSON.stringify({ app: 'lawsaab', exported: new Date().toISOString(), progress: p }, null, 1)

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
    const n: Progress = { ...o, xp: o.xp + gained, srs: { ...o.srs, [id]: review(o.srs[id], correct) }, streak, answered: o.answered + 1, correct: o.correct + (correct ? 1 : 0), combo, bestCombo: Math.max(o.bestCombo, combo), acts: o.acts.includes(act) ? o.acts : [...o.acts, act], daily: { ...daily, count: daily.count + 1 }, week: { ...o.week, [today]: (o.week[today] ?? 0) + 1 }, days: { ...o.days, [today]: bump(o.days[today], 1, correct ? 1 : 0, gained) } }
    const lvlBefore = levelFromXP(o.xp), lvlAfter = levelFromXP(n.xp)
    const all = earnedBadges({ answered: n.answered, correct: n.correct, bestCombo: n.bestCombo, bossWins: n.bossWins, perfectMatch: n.perfectMatch, acts: n.acts, streak: liveStreak(n.streak), mastered: mastered(n.srs), level: lvlAfter })
    const newBadges = all.filter(b => !o.badges.includes(b)); n.badges = [...o.badges, ...newBadges]
    commit(n)
    return { xp: gained, levelUp: lvlAfter > lvlBefore ? lvlAfter : null, badges: newBadges, goalHit: daily.count + 1 === DAILY_GOAL, usedFreeze, combo }
  }, [commit])
  const bonus = useCallback((xp: number) => { const o = ref.current; const t = dayKey(); const n = { ...o, xp: o.xp + xp, days: { ...o.days, [t]: bump(o.days[t], 0, 0, xp) } }; commit(n); const l = levelFromXP(n.xp); return l > levelFromXP(o.xp) ? l : null }, [commit])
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
