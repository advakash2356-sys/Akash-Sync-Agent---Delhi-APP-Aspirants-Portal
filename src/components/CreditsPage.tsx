import { Src } from './ui'
import { REPO } from '../site'

// Keep in step with THIRD_PARTY_NOTICES.md. Runtime libraries first, then fonts and build tools.
const ROWS: [string, string, string, string][] = [
  ['React, React DOM', 'MIT', 'Interface', 'https://github.com/facebook/react'],
  ['Apache ECharts', 'Apache-2.0', 'Progress charts (bundled, no CDN)', 'https://github.com/apache/echarts'],
  ['Vercel Web Analytics (@vercel/analytics)', 'MIT', 'Anonymous, cookieless page counts', 'https://github.com/vercel/analytics'],
  ['zrender (inside ECharts)', 'BSD-3-Clause', 'Chart drawing', 'https://github.com/ecomfe/zrender'],
  ['tslib (inside ECharts)', '0BSD', 'Runtime helpers', 'https://github.com/microsoft/tslib'],
  ['lucide-react', 'ISC', 'Icons', 'https://github.com/lucide-icons/lucide'],
  ['Fraunces (via @fontsource-variable)', 'SIL OFL 1.1 font, MIT package', 'Display type, self-hosted', 'https://github.com/undercasetype/Fraunces'],
  ['Inter (via @fontsource-variable)', 'SIL OFL 1.1 font, MIT package', 'Body type, self-hosted', 'https://github.com/rsms/inter'],
  ['Tailwind CSS', 'MIT', 'Styling (build time)', 'https://github.com/tailwindlabs/tailwindcss'],
  ['Vite and Vitest', 'MIT', 'Build and tests', 'https://github.com/vitejs/vite'],
  ['TypeScript', 'Apache-2.0', 'Types (build time)', 'https://github.com/microsoft/TypeScript'],
  ['oxlint', 'MIT', 'Linting (build time)', 'https://github.com/oxc-project/oxc'],
]
export default function CreditsPage() {
  return <article className="max-w-2xl mx-auto px-4 py-6 leading-relaxed">
    <p className="label text-brass-deep dark:text-brass">Credits and licences</p><h1 className="font-display text-4xl">Built with open source</h1>
    <p className="mt-3 opacity-85">LawSaab Arc is made by <strong>Akash Sync Agent</strong>. Thank you to the projects below. Each is used under its own licence; the full notices are in <Src href={`${REPO}/blob/main/THIRD_PARTY_NOTICES.md`}>THIRD_PARTY_NOTICES.md</Src>.</p>
    <div className="mt-5 overflow-x-auto card-surface"><table className="w-full text-sm"><caption className="sr-only">Open-source components and licences</caption>
      <thead><tr className="text-left border-b border-ink/10 dark:border-parchment/15"><th scope="col" className="p-3">Project</th><th scope="col" className="p-3">Licence</th><th scope="col" className="p-3">Used for</th></tr></thead>
      <tbody>{ROWS.map(([n, l, u, h]) => <tr key={n} className="border-b last:border-0 border-ink/10 dark:border-parchment/10 align-top"><td className="p-3"><Src href={h}>{n}</Src></td><td className="p-3">{l}</td><td className="p-3">{u}</td></tr>)}</tbody></table></div>
    <h2 className="font-display text-2xl mt-6">Content and design</h2>
    <ul className="list-disc pl-5 mt-2 space-y-1 opacity-90"><li>Study notes, questions and rule cards are AI-assisted and not reviewed by a lawyer. Check every section against the Bare Acts on India Code.</li><li>Statutory text belongs to the Government of India.</li><li>The four themes, confetti, spaced-repetition scheduler, share image and hero image are original to this project.</li><li>The source code is in <Src href={REPO}>the project repository</Src>.</li></ul>
    <p className="text-xs opacity-75 mt-8">Unofficial study aid, not affiliated with UPSC or GNCTD.</p>
  </article>
}
