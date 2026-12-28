const ROWS = [
  '...kkkkkk..',
  '..kyyyyyyk.',
  '.kywwyyyyok',
  '.kywyyyyyok',
  '.kywyyyyyok',
  '.kyyyyyyyok',
  '.kyyyyyyyok',
  '.kyyyyyyook',
  '..kyyyoook.',
  '...kkkkkk..',
]
const COLORS: Record<string, string> = { k: '#8a5a00', y: '#ffc93c', w: '#fff3b8', o: '#eea21c' }

let coinUrl: string | undefined

export function getCoinUrl(): string {
  if (coinUrl) return coinUrl

  const canvas = document.createElement('canvas')
  Object.assign(canvas, { width: 11, height: ROWS.length })
  const context = canvas.getContext('2d')
  ROWS.forEach((line, row) => {
    ;[...line].forEach((mark, column) => {
      const color = COLORS[mark]
      if (!context || !color) return
      context.fillStyle = color
      context.fillRect(column, row, 1, 1)
    })
  })
  coinUrl = canvas.toDataURL()
  return coinUrl
}
