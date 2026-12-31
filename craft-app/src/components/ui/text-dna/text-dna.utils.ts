import { clamp } from '@/lib/film'

export const lerp = (from: number, to: number, share: number) => from + (to - from) * share
export const round = (value: number) => Math.round(value * 100) / 100

/** 0 to 1, fast first. */
export const easeOut = (share: number) => 1 - (1 - clamp(share)) ** 3
/** 0 to 1, soft at both ends. */
export const easeInOut = (share: number) => {
  const x = clamp(share)
  return x * x * (3 - 2 * x)
}
/** 0 to 1 at an even pace between two moments. */
export const between = (time: number, from: number, to: number) => clamp((time - from) / (to - from))

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
/** What a reader sees as one letter, so an accent or a vowel sign never comes off. */
export const toLetters = (text: string) => Array.from(segmenter.segment(text), ({ segment }) => segment)

/** Arabic, Syriac, Mongolian and N'Ko change the shape of a letter with its neighbours. */
const JOINED = /([\p{Script=Arabic}\p{Script=Syriac}\p{Script=Mongolian}\p{Script=Nko}][\p{Script=Arabic}\p{Script=Syriac}\p{Script=Mongolian}\p{Script=Nko}\p{M}]*)/u
/** Letters that can stand in boxes of their own. A word whose letters are joined stays whole. */
export const toPieces = (text: string) =>
  text.split(JOINED).flatMap((part, i) => (i % 2 ? [part] : toLetters(part)))

/** Words and the spaces between them, in order. */
export const toWords = (text: string) => text.split(/(\s+)/).filter(Boolean)
export const isSpace = (text: string) => /^\s+$/.test(text)

/** Changes a style only if it differs, so what stands still costs nothing. */
export function setStyle(element: Element | null | undefined, name: string, value: string) {
  if (!(element instanceof HTMLElement || element instanceof SVGElement)) return
  if (element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value)
}
export const setVisible = (element: Element | null | undefined, isVisible: boolean) =>
  setStyle(element, 'visibility', isVisible ? 'visible' : 'hidden')
