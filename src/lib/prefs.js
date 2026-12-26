// Text size: the whole layout is in rem, so changing the root size scales it.
import { load, save } from './storage'

export const SIZES = [['normal', 'Normal', 16], ['large', 'Large', 18], ['larger', 'Larger', 20]]

export const getTextSize = () => load('jamb_text', 'normal')

export function setTextSize(key) {
  save('jamb_text', key)
  applyTextSize()
}

export function applyTextSize() {
  const [, , px] = SIZES.find(([k]) => k === getTextSize()) ?? SIZES[0]
  document.documentElement.style.fontSize = `${px}px`
}
