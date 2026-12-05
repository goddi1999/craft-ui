import { useState } from 'react'

/**
 * Index of the first item in the latest batch. Items from it on stagger in
 * together; a list that shrank or mounted fresh starts again from 0.
 */
export function useBatchStart(count: number) {
  const [batch, setBatch] = useState({ count, start: 0 })
  if (batch.count !== count) {
    const next = { count, start: count > batch.count ? batch.count : 0 }
    setBatch(next)
    return next.start
  }
  return batch.start
}
