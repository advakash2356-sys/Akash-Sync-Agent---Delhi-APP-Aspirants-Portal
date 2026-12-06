import { describe, it, expect } from 'vitest'
import { levelFromXP, xpForLevel, xpForAnswer, touchStreak, liveStreak, comboMultiplier } from './game'
import { review, interleave, INTERVALS, weakest } from './srs'

describe('levels', () => {
  it('matches thresholds', () => { for (let l = 1; l < 12; l++) { expect(levelFromXP(xpForLevel(l))).toBe(l); expect(levelFromXP(xpForLevel(l + 1) - 1)).toBe(l) } })
})
describe('xp', () => {
  it('combo and lucky', () => { expect(comboMultiplier(0)).toBe(1); expect(xpForAnswer(true, 5, false)).toBe(20); expect(xpForAnswer(true, 10, true)).toBe(60); expect(xpForAnswer(false, 9, true)).toBe(2) })
})
describe('streak', () => {
  const s0 = { count: 0, best: 0, lastDay: null, freezes: 1 }
  it('counts consecutive days', () => {
    const a = touchStreak(s0, '2026-12-01').s; const b = touchStreak(a, '2026-12-02').s
    expect(b.count).toBe(2); expect(touchStreak(b, '2026-12-02').s).toBe(b)
  })
  it('uses one freeze for one missed day', () => {
    const a = touchStreak(s0, '2026-12-01').s; const r = touchStreak(a, '2026-12-03')
    expect(r.usedFreeze).toBe(true); expect(r.s.count).toBe(2); expect(r.s.freezes).toBe(0)
    const r2 = touchStreak(r.s, '2026-12-05'); expect(r2.s.count).toBe(1)
  })
  it('live streak drops after a long gap', () => { const a = touchStreak(s0, '2026-12-01').s; expect(liveStreak(a, '2026-12-02')).toBe(1); expect(liveStreak({ ...a, freezes: 0 }, '2026-12-03')).toBe(0); expect(liveStreak(a, '2026-12-05')).toBe(0) })
  it('earns a freeze on day 7', () => { let s = { count: 0, best: 0, lastDay: null as string | null, freezes: 0 }; for (let d = 1; d <= 7; d++) s = touchStreak(s, `2026-12-0${d}`).s; expect(s.count).toBe(7); expect(s.freezes).toBe(1) })
})
describe('srs', () => {
  const now = Date.parse('2026-12-06T10:00:00')
  it('promotes and resets', () => {
    const a = review(undefined, true, now); expect(a.box).toBe(1); expect(a.due).toBeGreaterThan(now)
    const b = review(a, true, now); expect(b.box).toBe(2)
    const c = review(b, false, now); expect(c.box).toBe(1); expect(c.wrong).toBe(1)
    let d = c; for (let i = 0; i < 10; i++) d = review(d, true, now); expect(d.box).toBe(INTERVALS.length - 1)
  })
  it('interleaves groups', () => { expect(interleave(['a1', 'a2', 'b1', 'c1', 'b2'], s => s[0])).toEqual(['a1', 'b1', 'c1', 'a2', 'b2']) })
  it('ranks weakest group first', () => {
    const m = { x: review(undefined, false, now), y: review(undefined, true, now) }
    expect(weakest(m, [{ id: 'x', group: 'A' }, { id: 'y', group: 'B' }])[0]).toBe('A')
  })
})

import { parseBackup, exportBackup, hydrateProgress, knownCardIds } from './store'
import { mastered, dueIds, pruneStaleSrs } from './srs'
describe('backup import', () => {
  it('rejects junk and accepts a round trip', () => {
    expect(typeof parseBackup('nope')).toBe('string')
    expect(parseBackup('{"v":2}')).toBe('This is not a LawSaab Arc progress backup.')
    for (const app of ['lawsaab', 'lexup', 'akash-sync-delhi-app'] as const) {
      const r = parseBackup(JSON.stringify({ app, progress: { v: 1, xp: 9 } }))
      expect(typeof r === 'object' && r.xp, app).toBe(9)
    }
    expect(typeof parseBackup(JSON.stringify({ app: 'other-app', progress: { v: 1, xp: 9 } }))).toBe('string')
    const ok = parseBackup(JSON.stringify({ progress: { v: 1, xp: 120, srs: { 'q1-1': { box: 9, due: 1, seen: 1, right: 1, wrong: 0, last: 1 }, 'bad id!': {} }, streak: { count: 3, best: 4, lastDay: '2026-12-05', freezes: 5 }, days: { '2026-12-05': { n: 4, c: 3, xp: 40 }, hack: 1 }, settings: { sound: 'x' }, evil: '<script>' } }))
    expect(typeof ok).toBe('object')
    if (typeof ok === 'object') { expect(ok.xp).toBe(120); expect(ok.srs['q1-1'].box).toBe(5); expect(ok.srs['bad id!']).toBeUndefined(); expect(ok.streak.freezes).toBe(1); expect(Object.keys(ok.days)).toEqual(['2026-12-05']); expect(ok.settings.sound).toBe(false); expect('evil' in ok).toBe(false)
      const again = parseBackup(exportBackup(ok)); expect(typeof again === 'object' && again.xp).toBe(120) }
  })
})

describe('stale SRS pruning', () => {
  const stale = () => ({
    'q1-1': { box: 4, due: 1, seen: 2, right: 2, wrong: 0, last: 1 },
    'q8-2': { box: 4, due: 1, seen: 2, right: 2, wrong: 0, last: 1 },
    'q8-3': { box: 4, due: 1, seen: 2, right: 2, wrong: 0, last: 1 },
    'th-3': { box: 4, due: 0, seen: 1, right: 1, wrong: 0, last: 1 },
    'th-14': { box: 1, due: 0, seen: 1, right: 0, wrong: 1, last: 1 },
    'gone-card': { box: 5, due: 0, seen: 1, right: 1, wrong: 0, last: 1 },
  })
  it('drops progress for question and card ids that no longer exist', () => {
    expect(knownCardIds().has('q1-1')).toBe(true)
    for (const id of ['q8-2', 'q8-3', 'q8-4', 'th-3', 'th-14', 'gone-card']) expect(knownCardIds().has(id)).toBe(false)
    const cleaned = pruneStaleSrs(stale(), knownCardIds())
    expect(Object.keys(cleaned)).toEqual(['q1-1'])
    expect(mastered(cleaned)).toBe(1)
    expect(dueIds(cleaned, 10)).toEqual(['q1-1'])
    const loaded = hydrateProgress({ v: 1, srs: stale() })
    expect(Object.keys(loaded.srs)).toEqual(['q1-1'])
    expect(mastered(loaded.srs)).toBe(1)
    expect(dueIds(loaded.srs, 10)).toEqual(['q1-1'])
    const imported = parseBackup(JSON.stringify({ app: 'akash-sync-delhi-app', progress: { v: 1, srs: stale() } }))
    expect(typeof imported).toBe('object')
    if (typeof imported === 'object') {
      expect(Object.keys(imported.srs)).toEqual(['q1-1'])
      expect(mastered(imported.srs)).toBe(1)
    }
  })
})
