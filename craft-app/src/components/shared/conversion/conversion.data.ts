import type { Phrase, PickerOption, RatePoint } from '@/components/ui/conversion'

const language = (id: string, name: string, hint?: string): PickerOption => ({
  id,
  name,
  hint,
  mark: id.toUpperCase(),
})

export const LANGUAGES: PickerOption[] = [
  language('en', 'English'),
  language('de', 'German', 'Deutsch'),
  language('fr', 'French', 'Français'),
  language('es', 'Spanish', 'Español'),
  language('it', 'Italian', 'Italiano'),
  language('pt', 'Portuguese', 'Português'),
  language('pl', 'Polish', 'Polski'),
  language('tr', 'Turkish', 'Türkçe'),
  language('vi', 'Vietnamese', 'Tiếng Việt'),
  language('ja', 'Japanese', '日本語'),
  language('ko', 'Korean', '한국어'),
]

export const PHRASES: Record<string, Phrase> = {
  en: { text: 'Is this seat free?' },
  de: { text: 'Ist dieser Platz frei?' },
  fr: { text: 'Cette place est libre ?' },
  es: { text: '¿Está libre este asiento?' },
  it: { text: 'È libero questo posto?' },
  pt: { text: 'Este lugar está livre?' },
  pl: { text: 'Czy to miejsce jest wolne?' },
  tr: { text: 'Burası boş mu?' },
  vi: { text: 'Chỗ này còn trống không?' },
  ja: { text: 'この席は空いていますか？', reading: 'Kono seki wa aite imasu ka?' },
  ko: { text: '이 자리 비어 있나요?', reading: 'I jari bieo innayo?' },
}

export const CURRENCIES: PickerOption[] = [
  { id: 'EUR', name: 'Euro', mark: '€' },
  { id: 'USD', name: 'US Dollar', mark: '$' },
  { id: 'GBP', name: 'British Pound', mark: '£' },
  { id: 'CHF', name: 'Swiss Franc', mark: 'Fr' },
  { id: 'JPY', name: 'Japanese Yen', mark: '¥' },
  { id: 'PLN', name: 'Polish Zloty', mark: 'zł' },
  { id: 'VND', name: 'Vietnamese Dong', mark: '₫' },
]

/** Made up, for one euro. */
export const RATES: Record<string, number> = {
  EUR: 1,
  USD: 1.1,
  GBP: 0.86,
  CHF: 0.94,
  JPY: 171,
  PLN: 4.28,
  VND: 28900,
}

const DAY = 86_400_000
const RANGES = [
  { name: '1D', days: 1, swing: 0.002 },
  { name: '5D', days: 5, swing: 0.005 },
  { name: '1M', days: 30, swing: 0.012 },
  { name: '1Y', days: 365, swing: 0.05 },
  { name: '5Y', days: 1825, swing: 0.11 },
]
const POINTS = 48
const TODAY = Date.UTC(2026, 11, 17)

/** Made-up history that ends at today's rate. Waves instead of chance, so it never jumps. */
export const toHistory = (rate: number): Record<string, RatePoint[]> =>
  Object.fromEntries(
    RANGES.map(({ name, days, swing }, seed) => [
      name,
      Array.from({ length: POINTS }, (_, i) => {
        const back = 1 - i / (POINTS - 1)
        const wave =
          Math.sin(back * 5 + seed) + 0.45 * Math.sin(back * 17 + seed * 2) + 0.2 * Math.sin(back * 41)
        const today = Math.sin(seed) + 0.45 * Math.sin(seed * 2)
        return {
          date: new Date(TODAY - back * days * DAY),
          rate: rate * (1 + (wave - today) * swing * 0.5),
        }
      }),
    ]),
  )
