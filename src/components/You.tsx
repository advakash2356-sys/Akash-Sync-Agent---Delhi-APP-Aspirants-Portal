import { useEffect, useState, type ReactNode } from 'react'
import { KeyRound, Bell, Download, Moon, Volume2, Smartphone, Trash2, ShieldCheck } from 'lucide-react'
import { useProgress } from '../lib/store'
import { getKey, setKey } from '../lib/gemini'
import { canInstall, install, INSTALL_EVENT, enableReminder, disableReminder, downloadICS } from '../lib/pwa'
import { SOURCES } from '../content'
import { Disclaimer, Credit, Src, Privacy } from './ui'
import { emit } from './Celebrate'
import { ExamUpdates } from './ExamUpdates'
import { ThemePicker } from './ThemePicker'
import { useSpeechSupport } from './ListenButton'
import { clampRate, pickPreferredVoice } from '../lib/speech'

const Toggle = ({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) => <button role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)} className={`w-12 h-7 rounded-full p-1 transition ${on ? 'bg-brass' : 'bg-ink/20 dark:bg-parchment/20'}`}><span className={`block w-5 h-5 rounded-full bg-white shadow transition ${on ? 'translate-x-5' : ''}`} /></button>

const Row = ({ I, t, d, children }: { I: typeof Moon; t: string; d?: string; children: ReactNode }) => <div className="flex items-center gap-4 py-4 border-t border-ink/10 dark:border-parchment/10 first:border-0"><I size={20} className="text-brass shrink-0" aria-hidden /><div className="flex-1"><p className="font-semibold">{t}</p>{d && <p className="text-sm opacity-75">{d}</p>}</div>{children}</div>

export default function You() {
  const { p, update, reset } = useProgress()
  const s = p.settings; const set = (k: keyof typeof s, v: boolean) => update(o => ({ ...o, settings: { ...o.settings, [k]: v } }))
  const [key, setK] = useState(getKey()); const [saved, setSaved] = useState(!!getKey())
  const [installable, setInstallable] = useState(canInstall())
  useEffect(() => { const f = () => setInstallable(true); addEventListener(INSTALL_EVENT, f); return () => removeEventListener(INSTALL_EVENT, f) }, [])
  const { supported: speechOk, voices } = useSpeechSupport()
  const preferred = pickPreferredVoice(voices, s.voiceName || null)
  const reminder = async (v: boolean) => {
    if (!v) { await disableReminder(); set('reminder', false); return }
    const r = await enableReminder()
    if (r === 'periodic') { set('reminder', true); emit({ type: 'toast', text: 'Daily reminder on. You can turn it off here any time.' }) }
    else emit({ type: 'toast', text: r === 'denied' ? 'Notifications are blocked for this site.' : 'This browser cannot schedule reminders. Use the calendar reminder below.' })
  }
  return <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
    <div><p className="label text-brass-deep dark:text-brass">You</p><h1 className="font-display text-4xl">Settings</h1><p className="text-sm opacity-80 mt-1">No account needed.</p><Privacy className="mt-2 text-sm" /></div>
    <div className="card-surface p-5"><p className="font-semibold mb-3">Look</p><ThemePicker /></div>
    <div className="card-surface px-5">
      <Row I={Moon} t="Dark mode"><Toggle on={s.dark} set={v => set('dark', v)} label="Dark mode" /></Row>
      <Row I={Volume2} t="Sound effects" d="Off by default."><Toggle on={s.sound} set={v => set('sound', v)} label="Sound effects" /></Row>
      {speechOk && <Row I={Volume2} t="Auto-read cards" d="When this is on, the browser reads each card's question, then the answer after you reply. You can stop it any time."><Toggle on={s.autoRead} set={v => set('autoRead', v)} label="Auto-read cards" /></Row>}
      <Row I={Smartphone} t="Vibration" d="A short buzz on answers, on phones that support it."><Toggle on={s.haptics} set={v => set('haptics', v)} label="Vibration" /></Row>
      <Row I={Bell} t="Daily reminder" d="Opt-in and local: the installed app on Chrome/Android checks on its own. No push server, nothing stored about you. Skipped on days you have already studied."><Toggle on={s.reminder} set={reminder} label="Daily reminder" /></Row>
      <Row I={Bell} t="Calendar reminder" d="Works on any phone: adds a daily 7 PM event to your own calendar."><button className="btn-ghost text-sm min-h-9 px-4" onClick={() => downloadICS()}>Add</button></Row>
      {installable && <Row I={Download} t="Install the app" d="Opens straight into the feed and works offline."><button className="btn-solid text-sm min-h-9 px-4" onClick={async () => { await install(); setInstallable(false) }}>Install</button></Row>}
    </div>

    {speechOk && <div className="card-surface p-5 space-y-3">
      <p className="font-semibold flex items-center gap-2"><Volume2 size={18} className="text-brass" aria-hidden />Read-aloud voice</p>
      <p className="text-sm opacity-80">Uses this browser's built-in voices. Nothing is sent to a server. Indian English and Hindi are chosen first when this device has them.</p>
      <label className="block text-sm font-semibold">Voice
        <select className="mt-1 w-full rounded-full border border-ink/15 dark:border-parchment/20 bg-transparent px-4 min-h-11 font-normal" value={s.voiceName} onChange={e => update(o => ({ ...o, settings: { ...o.settings, voiceName: e.target.value } }))} aria-label="Read-aloud voice">
          <option value="">Auto ({preferred ? `${preferred.name} · ${preferred.lang}` : 'en-IN if available'})</option>
          {voices.map(v => <option key={v.name + v.lang} value={v.name}>{v.name} ({v.lang})</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold">Speed {s.speechRate.toFixed(2)}×
        <input type="range" min={0.8} max={1.2} step={0.05} value={s.speechRate} onChange={e => update(o => ({ ...o, settings: { ...o.settings, speechRate: clampRate(Number(e.target.value)) } }))} aria-label="Read-aloud speed" className="mt-2 w-full accent-[#d4a24c]" />
        <span className="flex justify-between text-xs font-normal opacity-70"><span>0.8×</span><span>1×</span><span>1.2×</span></span>
      </label>
    </div>}
    <div className="card-surface p-5">
      <p className="font-semibold flex items-center gap-2"><KeyRound size={18} className="text-brass" aria-hidden />Your own Gemini key (optional)</p>
      <p className="text-sm opacity-80 mt-1">Adds "Explain deeper" on cards. The key is stored only in this browser and sent only to Google. This site has no server key. Get a free key from <Src href="https://aistudio.google.com/apikey">Google AI Studio</Src>.</p>
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); setKey(key); setSaved(!!key.trim()); emit({ type: 'toast', text: key.trim() ? 'Key saved in this browser.' : 'Key removed.' }) }}>
        <input type="password" autoComplete="off" value={key} onChange={e => { setK(e.target.value); setSaved(false) }} placeholder="Paste your key" aria-label="Gemini API key" className="flex-1 min-w-0 rounded-full border border-ink/15 dark:border-parchment/20 bg-transparent px-4 min-h-11" />
        <button className="btn-solid">{saved ? 'Saved' : 'Save'}</button>
        {getKey() && <button type="button" className="btn-ghost" onClick={() => { setKey(''); setK(''); setSaved(false) }}>Remove</button>}
      </form>
    </div>
    <ExamUpdates />
    <div className="card-surface p-5 flex flex-wrap gap-2"><a className="btn-solid text-sm" href="#/progress">My progress, export and import</a><a className="btn-ghost text-sm" href="#/exams">Exams</a><a className="btn-ghost text-sm" href="#/privacy">Privacy notice</a><a className="btn-ghost text-sm" href="#/credits">Credits and licences</a></div>
    <div className="card-surface p-5 text-sm space-y-2"><p className="font-semibold flex items-center gap-2"><ShieldCheck size={18} className="text-brass" aria-hidden />Official sources</p><ul className="space-y-1.5">{SOURCES.map(x => <li key={x.u}><Src href={x.u}>{x.t}</Src></li>)}</ul></div>
    <div className="card-surface p-5"><button className="btn-ghost text-sm text-miss" onClick={() => { if (confirm('Reset all progress on this device? This cannot be undone.')) reset() }}><Trash2 size={16} aria-hidden />Reset my progress</button></div>
    <Disclaimer /><p className="text-xs opacity-75"><Credit /></p>
  </div>
}
