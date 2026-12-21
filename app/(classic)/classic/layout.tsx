import type { ReactNode } from 'react'
import { ClassicShell } from '@/components/classic/ClassicShell'

export default function ClassicLayout({ children }: { children: ReactNode }) {
  return <ClassicShell>{children}</ClassicShell>
}
