export const AVATAR_MOTIONS = ['still', 'follow', 'mood'] as const

/** Where the head is seen from, and how far it is turned for it, in degrees. */
export const AVATAR_ANGLES = ['front', 'three-quarter', 'side'] as const
export const AVATAR_TURNS = { front: 0, 'three-quarter': -36, side: -90 } as const
