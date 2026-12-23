'use client'

import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'
import Calendar, { type Props } from 'react-activity-calendar'

const subscribe = () => () => {}

export default function ActivityCalendar({ colorScheme, ...props }: Props) {
  const { resolvedTheme } = useTheme()
  const scheme = useSyncExternalStore<'dark' | 'light'>(
    subscribe,
    () => (resolvedTheme === 'dark' ? 'dark' : 'light'),
    () => 'light'
  )
  return <Calendar {...props} colorScheme={colorScheme ?? scheme} />
}
