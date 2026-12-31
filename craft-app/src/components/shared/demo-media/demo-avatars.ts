export type DemoAvatar = {
  id: string
  name: string
  /** A drawn face as a data URL, with a clear background. */
  imageUrl: string
}

type HairStyle = 'short' | 'long' | 'bun' | 'curly'

type Face = {
  name: string
  skin: string
  hair: string
  style: HairStyle
  shirt: string
}

const HAIR_BEHIND: Record<HairStyle, string> = {
  short: '',
  long: '<path d="M24 46a26 26 0 0 1 52 0v26a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8Z"/>',
  bun: '<circle cx="50" cy="13" r="10"/>',
  curly:
    '<circle cx="29" cy="40" r="11"/><circle cx="71" cy="40" r="11"/><circle cx="37" cy="24" r="12"/><circle cx="63" cy="24" r="12"/><circle cx="50" cy="19" r="12"/>',
}

function drawFace({ skin, hair, style, shirt }: Face) {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="256" height="256">',
    `<g fill="${hair}">${HAIR_BEHIND[style]}</g>`,
    `<path fill="${shirt}" d="M14 100c0-17 14-25 36-25s36 8 36 25Z"/>`,
    `<path fill="${skin}" d="M41 62h18v14a9 9 0 0 1-18 0Z"/>`,
    '<path fill="#000" opacity=".12" d="M41 66h18v4c-5 4-13 4-18 0Z"/>',
    `<ellipse fill="${skin}" cx="50" cy="46" rx="21" ry="24"/>`,
    `<path fill="${hair}" d="M28 45c-2-18 9-27 22-27s24 9 22 27c-3-9-9-14-17-15-10 0-22 3-27 15Z"/>`,
    '<g fill="#1f1a17"><circle cx="42" cy="48" r="2.6"/><circle cx="58" cy="48" r="2.6"/></g>',
    '<path fill="none" stroke="#1f1a17" stroke-width="2.4" stroke-linecap="round" d="M43 58q7 6 14 0"/>',
    '</svg>',
  ].join('')
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const FACES: Record<string, Face> = {
  anna: { name: 'Anna', skin: '#f2c7a5', hair: '#6b4226', style: 'long', shirt: '#7aa7f0' },
  fernanda: { name: 'Fernanda', skin: '#c98d62', hair: '#2f1d14', style: 'curly', shirt: '#f2b84b' },
  sophie: { name: 'Sophie', skin: '#f6d2b4', hair: '#8c5a33', style: 'bun', shirt: '#e98a9b' },
  camille: { name: 'Camille', skin: '#f3cbaa', hair: '#c98b45', style: 'long', shirt: '#6cbfa3' },
  helga: { name: 'Helga', skin: '#f1cdb2', hair: '#c9ccd2', style: 'bun', shirt: '#9b8be0' },
  michelle: { name: 'Michelle', skin: '#8a5a3c', hair: '#1d1512', style: 'long', shirt: '#f08a5d' },
  ada: { name: 'Ada', skin: '#6e432b', hair: '#17110f', style: 'curly', shirt: '#f4c542' },
  lucia: { name: 'Lucía', skin: '#e3ad82', hair: '#2b1a12', style: 'long', shirt: '#e0626a' },
  isabel: { name: 'Isabel', skin: '#dba277', hair: '#4a2c1b', style: 'bun', shirt: '#58a6c9' },
  ayse: { name: 'Ayşe', skin: '#e8b891', hair: '#3a2318', style: 'long', shirt: '#4fb0a5' },
  wilfred: { name: 'Wilfred', skin: '#5f3a26', hair: '#14100e', style: 'short', shirt: '#5b8def' },
  mateus: { name: 'Mateus', skin: '#b97d54', hair: '#23160f', style: 'curly', shirt: '#63b76c' },
  lukas: { name: 'Lukas', skin: '#f4cfb1', hair: '#b98545', style: 'short', shirt: '#4d6fa8' },
  felix: { name: 'Felix', skin: '#f0c6a3', hair: '#5a3a22', style: 'short', shirt: '#ef9a4e' },
  james: { name: 'James', skin: '#7c4e33', hair: '#1a1310', style: 'short', shirt: '#a58be8' },
  liam: { name: 'Liam', skin: '#f8d8c0', hair: '#c4622d', style: 'short', shirt: '#4fa77b' },
  carlos: { name: 'Carlos', skin: '#c48a5e', hair: '#2a1a12', style: 'short', shirt: '#dd6b5b' },
  elias: { name: 'Elias', skin: '#dfa87e', hair: '#21150f', style: 'curly', shirt: '#6f8fd8' },
  lena: { name: 'Lena', skin: '#f7d5ba', hair: '#d9a85a', style: 'long', shirt: '#ee8fb0' },
  linh: { name: 'Linh', skin: '#efc49c', hair: '#15110f', style: 'bun', shirt: '#6bb8d6' },
}

/** Faces for the demos, drawn in code so that no picture has to be loaded. */
export const DEMO_AVATARS: DemoAvatar[] = Object.entries(FACES).map(([id, face]) => ({
  id,
  name: face.name,
  imageUrl: drawFace(face),
}))

const BY_ID = new Map(DEMO_AVATARS.map((avatar) => [avatar.id, avatar]))

export const getDemoAvatar = (id: string) => BY_ID.get(id)
