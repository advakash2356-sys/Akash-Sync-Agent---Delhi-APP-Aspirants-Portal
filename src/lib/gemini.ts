// Bring-your-own-key Gemini. The key is stored only in this browser (localStorage) and sent only to Google.
const K = 'asa-byok-gemini'
export const getKey = () => { try { return localStorage.getItem(K) ?? '' } catch { return '' } }
export const setKey = (k: string) => { try { if (k) localStorage.setItem(K, k.trim()); else localStorage.removeItem(K) } catch { /* blocked */ } }
export async function explainDeeper(prompt: string, ref: string): Promise<string> {
  const key = getKey(); if (!key) throw new Error('Add your own Gemini key in Settings first.')
  const text = `You are a careful tutor for India's UPSC Assistant Public Prosecutor (GNCTD) recruitment test. In under 160 words, explain the answer below and give one memory trick. Cite only sections you are sure of; otherwise say "verify in the Bare Act". Never invent case law, past papers or statistics. Plain text.\n\n${prompt.slice(0, 1500)}\nReference: ${ref.slice(0, 200)}`
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ parts: [{ text }] }], generationConfig: { maxOutputTokens: 500, temperature: 0.2 } }), signal: AbortSignal.timeout(20000),
  })
  if (r.status === 400 || r.status === 403) throw new Error('Google rejected the key. Check it in Settings.')
  if (r.status === 429) throw new Error('Rate limit reached on your key. Try again in a minute.')
  if (!r.ok) throw new Error('Gemini is unavailable right now.')
  const d = await r.json(); const out = d?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('').trim()
  if (!out) throw new Error('Gemini returned nothing. Try again.')
  return out
}
