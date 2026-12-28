const LETTER_ROWS: Record<string, string[]> = {
  L: ['xx....', 'xx....', 'xx....', 'xx....', 'xx....', 'xx....', 'xxxxxx', 'xxxxxx'],
  e: ['', '', '.xxxx.', 'xx..xx', 'xxxxxx', 'xx....', 'xx..xx', '.xxxx.'],
  s: ['', '', '.xxxxx', 'xx....', 'xxxxx.', '.xxxxx', '....xx', 'xxxxx.'],
  o: ['', '', '.xxxx.', 'xx..xx', 'xx..xx', 'xx..xx', 'xx..xx', '.xxxx.'],
  n: ['', '', 'xxxxx.', 'xx..xx', 'xx..xx', 'xx..xx', 'xx..xx', 'xx..xx'],
  g: ['', '', '.xxxxx', 'xx..xx', 'xx..xx', '.xxxxx', '....xx', 'xxxxx.'],
}
const LINES = ['Lesson', 'Log']

const DOT = 2
const LETTER_WIDTH = 14
const LINE_HEIGHT = 21
const DROP_FROM = 90

function drawLetter(letter: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 6 * DOT + 2
  canvas.height = 8 * DOT + 4
  const context = canvas.getContext('2d')
  if (!context) return canvas

  const rows = LETTER_ROWS[letter] ?? []
  const dots = rows.flatMap((row, rowIndex) =>
    [...row].flatMap((dot, column) =>
      dot === 'x' ? [{ x: 1 + column * DOT, y: 1 + rowIndex * DOT }] : [],
    ),
  )
  context.fillStyle = '#12473a'
  dots.forEach(({ x, y }) => context.fillRect(x - 1, y - 1, DOT + 2, DOT + 4))
  context.fillStyle = '#ffffff'
  dots.forEach(({ x, y }) => context.fillRect(x, y, DOT, DOT))
  return canvas
}

export function createLogo(width: number, top: number) {
  const letters = LINES.flatMap((line, lineIndex) =>
    [...line].map((letter, index) => ({
      image: drawLetter(letter),
      left: Math.round(width / 2 - (line.length * LETTER_WIDTH) / 2 + index * LETTER_WIDTH),
      top: top + lineIndex * LINE_HEIGHT,
    })),
  )

  return (context: CanvasRenderingContext2D, seconds: number) => {
    letters.forEach((letter, order) => {
      const progress = Math.min(1, (seconds - 0.15 - order * 0.07) / 0.4)
      if (progress <= 0) return
      const drop = Math.round((1 - progress) ** 3 * DROP_FROM)
      context.drawImage(letter.image, letter.left, letter.top - drop)
    })
  }
}
