import { useCallback, useEffect, useRef, useState } from 'react'

/** A boolean that flips true when triggered, then auto-resets to false after `ms`.
 *  Used for transient "✓ saved" confirmations. */
export function useTimedFlag(ms = 2500): [boolean, () => void] {
  const [on, setOn] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const trigger = useCallback(() => {
    setOn(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOn(false), ms)
  }, [ms])

  return [on, trigger]
}
