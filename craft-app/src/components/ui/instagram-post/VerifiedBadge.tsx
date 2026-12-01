import { VERIFIED_BLUE } from './instagram-post.constants'
import { badgePath } from './instagram-post.utils'

const PATH = badgePath()

/** The blue scalloped check mark after a verified username. */
export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label="Verified" className={className}>
      <path d={PATH} fill={VERIFIED_BLUE} />
      <path
        d="M7.6 12.3l3 3 5.9-6.2"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
