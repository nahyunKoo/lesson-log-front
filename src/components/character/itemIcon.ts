import type { CharacterLook, Outfit, Shape } from '../../types/character'
import type { Place } from '../../types/group'
import type { ItemKey } from '../../types/studentApp'
import { SHAPE_COLORS } from '../../utils/characterColors'
import { CHARACTER_SHAPES } from './characterShapes'
import { drawItems, getSprite, STANDING } from './characterSprite'
import { getOutfitColor } from './items/outfits'
import { drawOutline, type PixelMap, shade, toCanvas, toCroppedCanvas, toKey } from './pixelMap'
import { drawPlace } from './places/drawPlace'
import { PIXEL } from './shapes/geometry'

const SHIRT = [
  '....xxx..xxx....',
  '..xxxxxxxxxxxx..',
  '.xxxxxxxxxxxxxx.',
  'xxxxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxxx',
  'xxx.xxxxxxxx.xxx',
  '.x..xxxxxxxx..x.',
  '....xxxxxxxx....',
  '....xxxxxxxx....',
  '....xxxxxxxx....',
  '....xxxxxxxx....',
  '....xxxxxxxx....',
]
const ICON_BOX = { width: 58, height: 46 }

export interface ItemIcon {
  url: string
  width: number
  height: number
}

function drawOutfit(outfit: Outfit): HTMLCanvasElement {
  const pixels: PixelMap = new Map()
  const body = CHARACTER_SHAPES.bean
  SHIRT.forEach((line, row) => {
    ;[...line].forEach((mark, column) => {
      if (mark !== 'x') return
      const point: [number, number] = [
        (column + 0.5 - 8) * PIXEL,
        body.eyeY - 0.4 - (row + 0.5) * PIXEL,
      ]
      const color = getOutfitColor(outfit, body, point) ?? '#ffffff'
      const isShadow = column > 10 && row > 3
      pixels.set(toKey(column + 1, row + 1), isShadow ? shade(color, -0.14) : color)
    })
  })
  drawOutline(pixels, '#181b20')
  return toCanvas(pixels, 18, 14)
}

function drawWearable(items: Pick<CharacterLook, 'hat' | 'glasses'>): HTMLCanvasElement {
  const pixels: PixelMap = new Map()
  drawItems(pixels, { shape: 'bear', color: '#ffffff', ...items })
  drawOutline(pixels, '#1d2024')
  return toCroppedCanvas(pixels)
}

function drawPlaceIcon(place: Place, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  Object.assign(canvas, { width, height })
  drawPlace(canvas, place)
  return canvas
}

function toIcon(canvas: HTMLCanvasElement, scale: number): ItemIcon {
  return {
    url: canvas.toDataURL(),
    width: canvas.width * scale,
    height: canvas.height * scale,
  }
}

function getFittingScale({ width, height }: HTMLCanvasElement): number {
  const scale = Math.min(ICON_BOX.width / width, ICON_BOX.height / height)
  return Math.max(1.5, Math.min(4, Math.floor(scale * 2) / 2))
}

function getShapeIcon(shape: Shape): ItemIcon {
  return toIcon(getSprite({ shape, color: SHAPE_COLORS[shape] }, STANDING), 1.5)
}

function createItemIcon({ slot, id }: ItemKey): ItemIcon {
  switch (slot) {
    case 'shape':
      return getShapeIcon(id)
    case 'place':
      return toIcon(drawPlaceIcon(id, 30, 22), 2)
    case 'outfit':
      return toIcon(drawOutfit(id), 2.5)
    case 'hat':
    case 'glasses': {
      const canvas = drawWearable({ [slot]: id })
      return toIcon(canvas, getFittingScale(canvas))
    }
  }
}

const cachedIcons = new Map<string, ItemIcon>()

export function getItemIcon(item: ItemKey): ItemIcon {
  const icon = cachedIcons.get(item.id) ?? createItemIcon(item)
  cachedIcons.set(item.id, icon)
  return icon
}

export function getPlacePicture(place: Place): string {
  return drawPlaceIcon(place, 100, 60).toDataURL()
}
