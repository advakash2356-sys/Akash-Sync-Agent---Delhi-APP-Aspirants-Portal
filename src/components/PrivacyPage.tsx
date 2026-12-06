import type { ReactNode } from 'react'
import { ExamUpdates, Unsubscribe, EXAM_UPDATES_ON } from './ExamUpdates'
import { Credit, PRIVACY } from './ui'
import { ISSUES, PRIVACY_CONTACT } from '../site'
import { UNLOCK_ON } from '../lib/unlock'

const H = ({ children }: { children: ReactNode }) => <h2 className="font-display text-2xl mt-6">{children}</h2>
export default function PrivacyPage() {
  return <article className="max-w-2xl mx-auto px-4 py-6 leading-relaxed">
    <p className="label text-brass-deep dark:text-brass">Privacy notice · updated 6 Dec 2026</p><h1 className="font-display text-4xl">Your data and LawSaab Arc</h1>
    <p className="mt-3 font-semibold">{PRIVACY}</p>
    <H>What stays on your device</H><p>Your answers, review schedule, XP, streaks, badges, settings and any Gemini key you add are saved only in your browser's local storage. We cannot see them. Clearing site data or "Reset my progress" deletes them. Export and import move them as a file that stays with you.</p>
    <H>Anonymous visit counts</H><p>We use Vercel Web Analytics to count visits to each screen (for example "Games"). It sets no cookies and stores no ID in your browser. We see only aggregated numbers (pages, referrer, country, device and browser type), never a person. We never send your answers, keys or email. Vercel processes the request to count it and does not give us your IP address.</p>
    <H>Exam vote (optional)</H>
    {UNLOCK_ON ? <p>The "Unlock the next exam" button adds 1 to a shared count. We store that number, and a one-way scrambled fingerprint of your network address (a salted SHA-256 hash, never the address itself) that is deleted automatically after 24 hours so one network cannot vote many times. A flag in your browser's local storage remembers that you voted. No name, email or account is involved.</p>
      : <p>The "Unlock the next exam" vote counter is not switched on yet, so nothing is collected. When it opens, it will store only a number, plus a salted one-way hash of your network address that is deleted after 24 hours to stop repeat votes. No name, email or account is involved.</p>}
    <p>Once the vote counter is switched on, the scrambled network-address fingerprint still counts as personal data under India's DPDP Act, even though it is one-way. We keep it only to stop one network voting many times, and it is deleted automatically after 24 hours. You can ask us to erase anything we hold using the contact below.</p>
    <H>Gemini key (optional)</H><p>If you add your own Gemini key, it is sent only from your browser directly to Google when you tap "Explain deeper". It never reaches our servers. Google's terms apply to that request.</p>
    <H>Exam update emails (optional)</H>
    {EXAM_UPDATES_ON ? <>
      <ul className="list-disc pl-5 space-y-1"><li><strong>What:</strong> your email address only. No name, phone or device data.</li><li><strong>Why:</strong> only to send Delhi APP exam updates from LawSaab Arc (purpose limitation). We will not use it for anything else, or sell or share it.</li><li><strong>Legal basis:</strong> your consent (DPDP Act 2023 and GDPR). You confirm through the email our mailing service sends.</li><li><strong>Where:</strong> stored by our email provider, Buttondown.</li><li><strong>How long:</strong> until you unsubscribe, and deleted at the latest 12 months after our last email to you.</li><li><strong>Withdraw and erase:</strong> use the unsubscribe link in any email or the form below. It deletes your record, not just hides it.</li></ul>
      <div className="mt-4"><ExamUpdates /></div><div className="mt-4"><Unsubscribe /></div></>
      : <p>This is not switched on yet, and we collect no email. If it opens, it will collect only an email address, with your consent, for exam updates, with one-click unsubscribe and deletion.</p>}
    <H>Your rights and contact</H><p>The operator is Akash Sync Agent. Because the app keeps no personal data about you, there is usually nothing to access or erase on our side. You can still ask what we hold, ask for correction, withdraw consent or ask for erasure at any time. Contact: {PRIVACY_CONTACT ? <a className="underline" href={`mailto:${PRIVACY_CONTACT}`}>{PRIVACY_CONTACT}</a> : <a className="underline" href={ISSUES} target="_blank" rel="noopener noreferrer">Contact via GitHub issues</a>}. Please do not post personal details in a public issue; ask for a private way to reply. Children under 18 should not sign up for emails.</p>
    <p className="text-xs opacity-75 mt-8"><Credit /> · Unofficial study aid, not affiliated with UPSC or GNCTD. · <a className="underline" href="#/credits">Credits and licences</a></p>
  </article>
}
