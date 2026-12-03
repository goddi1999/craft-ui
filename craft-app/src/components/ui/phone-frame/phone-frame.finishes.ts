import type { IphoneFinish } from './phone-frame.types'

/**
 * Every official iPhone finish from iPhone 11 (2019) to iPhone 18 Pro (2026), named as Apple names
 * it on support.apple.com/en-us/108044 ("Identify your iPhone model"), newest first. `hsl` is
 * [hue, saturation %, lightness %] of the finish as it reads on Apple's swatches: an approximation
 * of a real material, which the frame turns into brushed-metal gradients.
 *
 * Apple reused some names for different shades (Blue, Green, Purple, Yellow, Pink): the plain id is
 * the newest one, and older ones carry the model number (`blue-13` is the iPhone 13 blue). Finishes
 * Apple kept across generations under one name (Black, White, Silver, Gold, Graphite, Midnight,
 * Starlight, (PRODUCT)RED, the titaniums) have one entry.
 */
export const IPHONE_FINISHES = {
'glacier': { name: 'Glacier', models: 'iPhone 18 Pro, 18 Pro Max', hsl: [200, 31, 87] },
  'burgundy': { name: 'Burgundy', models: 'iPhone 18 Pro, 18 Pro Max', hsl: [343, 44, 25] },
  'cosmic-orange': { name: 'Cosmic Orange', models: 'iPhone 17 Pro, 17 Pro Max', hsl: [24, 93, 57] },
  'deep-blue': { name: 'Deep Blue', models: 'iPhone 17 Pro, 17 Pro Max', hsl: [228, 20, 25] },
  'mist-blue': { name: 'Mist Blue', models: 'iPhone 17', hsl: [214, 36, 75] },
  'sage': { name: 'Sage', models: 'iPhone 17', hsl: [74, 20, 66] },
  'lavender': { name: 'Lavender', models: 'iPhone 17', hsl: [271, 35, 85] },
  'soft-pink': { name: 'Soft Pink', models: 'iPhone 17e', hsl: [0, 54, 89] },
  'space-black': { name: 'Space Black', models: 'iPhone Air, iPhone 14 Pro, 14 Pro Max', hsl: [20, 3, 17] },
  'cloud-white': { name: 'Cloud White', models: 'iPhone Air', hsl: [48, 19, 95] },
  'light-gold': { name: 'Light Gold', models: 'iPhone Air', hsl: [41, 56, 82] },
  'sky-blue': { name: 'Sky Blue', models: 'iPhone Air', hsl: [205, 44, 85] },
  'black-titanium': { name: 'Black Titanium', models: 'iPhone 15 Pro, 15 Pro Max, 16 Pro, 16 Pro Max', hsl: [240, 1, 24] },
  'white-titanium': { name: 'White Titanium', models: 'iPhone 15 Pro, 15 Pro Max, 16 Pro, 16 Pro Max', hsl: [48, 16, 94] },
  'natural-titanium': { name: 'Natural Titanium', models: 'iPhone 15 Pro, 15 Pro Max, 16 Pro, 16 Pro Max', hsl: [38, 8, 72] },
  'desert-titanium': { name: 'Desert Titanium', models: 'iPhone 16 Pro, 16 Pro Max', hsl: [26, 27, 65] },
  'blue-titanium': { name: 'Blue Titanium', models: 'iPhone 15 Pro, 15 Pro Max', hsl: [217, 19, 30] },
  'ultramarine': { name: 'Ultramarine', models: 'iPhone 16, 16 Plus', hsl: [228, 84, 78] },
  'teal': { name: 'Teal', models: 'iPhone 16, 16 Plus', hsl: [177, 30, 76] },
  'pink': { name: 'Pink', models: 'iPhone 16, 16 Plus', hsl: [321, 73, 81] },
  'pink-15': { name: 'Pink', models: 'iPhone 15, 15 Plus', hsl: [356, 33, 84] },
  'blue': { name: 'Blue', models: 'iPhone 15, 15 Plus', hsl: [202, 13, 83] },
  'green': { name: 'Green', models: 'iPhone 15, 15 Plus', hsl: [100, 15, 80] },
  'yellow': { name: 'Yellow', models: 'iPhone 15, 15 Plus', hsl: [50, 43, 83] },
  'deep-purple': { name: 'Deep Purple', models: 'iPhone 14 Pro, 14 Pro Max', hsl: [270, 11, 35] },
  'gold': { name: 'Gold', models: 'iPhone 11 Pro, 12 Pro, 13 Pro, 14 Pro (and Max)', hsl: [41, 63, 88] },
  'blue-14': { name: 'Blue', models: 'iPhone 14, 14 Plus', hsl: [209, 26, 70] },
  'purple': { name: 'Purple', models: 'iPhone 14, 14 Plus', hsl: [279, 26, 89] },
  'yellow-14': { name: 'Yellow', models: 'iPhone 14, 14 Plus', hsl: [50, 91, 73] },
  'midnight': { name: 'Midnight', models: 'iPhone 13, 13 mini, 14, 14 Plus, SE (3rd gen)', hsl: [210, 17, 16] },
  'starlight': { name: 'Starlight', models: 'iPhone 13, 13 mini, 14, 14 Plus, SE (3rd gen)', hsl: [27, 48, 95] },
  'product-red': { name: '(PRODUCT)RED', models: 'iPhone 11 – 14, SE (2nd and 3rd gen)', hsl: [355, 76, 46] },
  'sierra-blue': { name: 'Sierra Blue', models: 'iPhone 13 Pro, 13 Pro Max', hsl: [209, 34, 71] },
  'alpine-green': { name: 'Alpine Green', models: 'iPhone 13 Pro, 13 Pro Max', hsl: [117, 9, 37] },
  'blue-13': { name: 'Blue', models: 'iPhone 13, 13 mini', hsl: [200, 55, 34] },
  'pink-13': { name: 'Pink', models: 'iPhone 13, 13 mini', hsl: [14, 77, 91] },
  'green-13': { name: 'Green', models: 'iPhone 13, 13 mini', hsl: [117, 15, 26] },
  'pacific-blue': { name: 'Pacific Blue', models: 'iPhone 12 Pro, 12 Pro Max', hsl: [204, 27, 25] },
  'graphite': { name: 'Graphite', models: 'iPhone 12 Pro, 12 Pro Max, 13 Pro, 13 Pro Max', hsl: [48, 3, 31] },
  'blue-12': { name: 'Blue', models: 'iPhone 12, 12 mini', hsl: [210, 51, 35] },
  'green-12': { name: 'Green', models: 'iPhone 12, 12 mini', hsl: [113, 45, 89] },
  'purple-12': { name: 'Purple', models: 'iPhone 12, 12 mini', hsl: [249, 52, 79] },
  'midnight-green': { name: 'Midnight Green', models: 'iPhone 11 Pro, 11 Pro Max', hsl: [138, 6, 33] },
  'space-gray': { name: 'Space Gray', models: 'iPhone 11 Pro, 11 Pro Max', hsl: [20, 2, 32] },
  'purple-11': { name: 'Purple', models: 'iPhone 11', hsl: [258, 15, 83] },
  'green-11': { name: 'Green', models: 'iPhone 11', hsl: [156, 46, 78] },
  'yellow-11': { name: 'Yellow', models: 'iPhone 11', hsl: [48, 100, 75] },
  'silver': { name: 'Silver', models: 'iPhone 11 Pro – 14 Pro, 17 Pro, 18 Pro (and Max)', hsl: [80, 5, 89] },
  'black': { name: 'Black', models: 'iPhone 11, 12, 15, 16, 16e, 17, 17e, 18 Pro (and Plus, mini, Max)', hsl: [220, 3, 17] },
  'white': { name: 'White', models: 'iPhone 11, 12, 16, 16e, 17, 17e (and Plus, mini), SE (2nd gen)', hsl: [60, 13, 95] },
} as const satisfies Record<string, IphoneFinish>
