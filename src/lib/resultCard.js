// Draws a result as a square picture, ready to send on WhatsApp.
export function resultCard({ score, title, subjects, date }) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1080
  const c = canvas.getContext('2d')
  const font = (weight, size) => (c.font = `${weight} ${size}px system-ui, sans-serif`)
  const write = (text, x, y, color, align = 'center', max = 900) => {
    c.fillStyle = color
    c.textAlign = align
    c.fillText(text, x, y, max)
  }

  c.fillStyle = '#1d4ed8'
  c.fillRect(0, 0, 1080, 1080)
  font(900, 52)
  write('JAMB Prep', 540, 110, '#ffffff')
  font(400, 36)
  write(`${title}, ${date}`, 540, 168, '#dbeafe')
  font(900, 210)
  write(score, 540, 440, '#ffffff')

  c.fillStyle = '#ffffff'
  c.beginPath()
  c.roundRect?.(90, 530, 900, 400, 32)
  if (!c.roundRect) c.rect(90, 530, 900, 400)
  c.fill()
  subjects.slice(0, 4).forEach((s, i) => {
    const y = 620 + i * 85
    font(700, 40)
    write(s.name, 140, y, '#0f172a', 'left', 520)
    font(400, 40)
    write(`${s.correct}/${s.total} correct`, 940, y, '#64748b', 'right', 320)
  })
  font(700, 38)
  write('Can you beat it?', 540, 1010, '#ffffff')

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('no picture'))), 'image/png'))
}
