// Draws a share image with no personal data: streak, level, mastered cards, brand credit.
export async function shareCard(d: { streak: number; level: number; xp: number; mastered: number; best: number }) {
  const W = 1080, H = 1350; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!
  await document.fonts?.ready
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b1713'); g.addColorStop(1, '#0f0d0b'); x.fillStyle = g; x.fillRect(0, 0, W, H)
  x.strokeStyle = 'rgba(212,162,76,.5)'; x.lineWidth = 4; x.strokeRect(48, 48, W - 96, H - 96)
  x.fillStyle = '#d4a24c'; x.font = '600 34px "Inter Variable", sans-serif'; x.fillText('LAWSAAB ARC · LEVEL UP FOR THE DELHI APP EXAM', 100, 160)
  x.fillStyle = '#f4eee2'; x.font = '500 300px "Fraunces Variable", serif'; x.fillText(String(d.streak), 100, 520)
  x.font = 'italic 300 84px "Fraunces Variable", serif'; x.fillStyle = '#d4a24c'; x.fillText(d.streak === 1 ? 'day streak' : 'day streak', 100, 630)
  const rows: [string, string][] = [['Level', String(d.level)], ['XP', d.xp.toLocaleString('en-IN')], ['Cards mastered', String(d.mastered)], ['Best combo', String(d.best)]]
  x.font = '600 44px "Inter Variable", sans-serif'
  rows.forEach(([k, v], i) => { const y = 800 + i * 100; x.fillStyle = 'rgba(244,238,226,.7)'; x.fillText(k, 100, y); x.fillStyle = '#f4eee2'; x.textAlign = 'right'; x.fillText(v, W - 100, y); x.textAlign = 'left' })
  x.fillStyle = 'rgba(244,238,226,.6)'; x.font = '500 30px "Inter Variable", sans-serif'; x.fillText('Made by Akash Sync Agent · Unofficial study aid', 100, H - 110)
  const blob: Blob = await new Promise(r => c.toBlob(b => r(b!), 'image/png'))
  const file = new File([blob], 'lawsaab-streak.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'My LawSaab Arc streak' }); return } catch { /* cancelled */ return } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
