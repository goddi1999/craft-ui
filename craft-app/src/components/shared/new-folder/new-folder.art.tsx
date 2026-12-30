import type { FolderWork } from '@/components/ui/new-folder'

const VIEW = {
  viewBox: '0 0 110 100',
  preserveAspectRatio: 'xMidYMin slice',
  'aria-hidden': true,
} as const

const CASSETTE = (
  <svg {...VIEW}>
    <path fill="#d8402f" d="M0 0h110v100H0z" />
    <rect x="16" y="16" width="78" height="50" rx="6" fill="#fff4e2" />
    <rect x="22" y="22" width="66" height="9" rx="2" fill="#f2b33d" />
    <rect x="30" y="37" width="50" height="19" rx="9.5" fill="#26222b" />
    <circle cx="41" cy="46.5" r="5.5" fill="#fff4e2" />
    <circle cx="69" cy="46.5" r="5.5" fill="#fff4e2" />
  </svg>
)

const HANDHELD = (
  <svg {...VIEW}>
    <path fill="#17231f" d="M0 0h110v100H0z" />
    <rect x="28" y="10" width="54" height="90" rx="8" fill="#a5d64c" />
    <rect x="34" y="17" width="42" height="33" rx="4" fill="#2c4632" />
    <path fill="#cfe99a" d="M42 40h6v-6h6v-6h6v6h6v6h4v5H42z" />
    <path fill="#17231f" d="M41 58h6v5h5v6h-5v5h-6v-5h-5v-6h5z" />
    <circle cx="69" cy="62" r="4.5" fill="#d8402f" />
  </svg>
)

const PLAYER = (
  <svg {...VIEW}>
    <path fill="#f7f7f9" d="M0 0h110v100H0z" />
    <rect x="30" y="12" width="50" height="88" rx="7" fill="#c4c8cf" />
    <rect
      x="36"
      y="19"
      width="38"
      height="27"
      rx="3"
      fill="#fff"
      stroke="#3a3d44"
      strokeWidth="2"
    />
    <path fill="#f08a3c" d="M42 41l8-12 6 8 4-5 7 9z" />
    <circle cx="55" cy="70" r="17" fill="#f7f7f9" />
    <circle cx="55" cy="70" r="6" fill="#c4c8cf" />
  </svg>
)

const CAMERA = (
  <svg {...VIEW}>
    <path fill="#3f63d6" d="M0 0h110v100H0z" />
    <rect x="18" y="22" width="74" height="50" rx="8" fill="#f3ead9" />
    <rect x="26" y="15" width="22" height="9" rx="3" fill="#26222b" />
    <circle cx="55" cy="47" r="17" fill="#26222b" />
    <circle cx="55" cy="47" r="10" fill="#7fa4ff" />
    <circle cx="82" cy="31" r="3.5" fill="#d8402f" />
  </svg>
)

const PLANT = (
  <svg {...VIEW}>
    <path fill="#f3d9c6" d="M0 0h110v100H0z" />
    <path
      fill="#2f7d55"
      d="M55 66C30 62 24 38 28 20c20 4 28 22 27 46zM55 66c0-26 10-38 28-42 2 22-8 38-28 42z"
    />
    <path fill="#c1592f" d="M36 64h38l-6 36H42z" />
  </svg>
)

const CHAIR = (
  <svg {...VIEW}>
    <path fill="#e7c04b" d="M0 0h110v100H0z" />
    <rect x="34" y="12" width="42" height="38" rx="10" fill="#7a3d8f" />
    <rect x="28" y="50" width="54" height="13" rx="6.5" fill="#5c2b6e" />
    <path stroke="#26222b" strokeWidth="4" strokeLinecap="round" d="M36 63l-5 37M74 63l5 37" />
  </svg>
)

export const ART = [CASSETTE, HANDHELD, PLAYER, CAMERA, PLANT, CHAIR]

export const toWork = (id: string, art: number): FolderWork => ({ id, art: ART[art % ART.length] })
