import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'

import { useIsEmbedded } from '@/hooks'
import { cn } from '@/lib/utils'

import { AppTopBar } from './AppTopBar'

type DemoLayoutProps = {
  children?: ReactNode
  backTo?: string
  backLabel?: string
  className?: string
}

export function DemoLayout({
  children,
  backTo = '/',
  backLabel = 'All examples',
  className,
}: DemoLayoutProps) {
  const isEmbedded = useIsEmbedded()

  return (
    <div className={cn('relative min-h-svh', className)}>
      {isEmbedded ? null : <AppTopBar backTo={backTo} backLabel={backLabel} />}
      {children ?? <Outlet />}
    </div>
  )
}
