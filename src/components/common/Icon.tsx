import type { ReactNode } from 'react'

// Small inline icon set (keeps the app dependency-free and CSP-friendly).
// `currentColor` lets each icon inherit color from its context.
export type IconName =
  | 'camera'
  | 'shield'
  | 'sensor'
  | 'protection'
  | 'chevron-down'
  | 'chevron-up'
  | 'minus'
  | 'plus'
  | 'truck'
  | 'check'
  | 'arrow-right'

const paths: Record<IconName, ReactNode> = {
  camera: (
    <>
      <rect x="2.5" y="5.5" width="14" height="11" rx="2.5" />
      <path d="M16.5 9l4-2.5v9L16.5 13" />
      <circle cx="8" cy="11" r="2.4" />
    </>
  ),
  shield: <path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />,
  sensor: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M6 6a8.5 8.5 0 000 12M18 6a8.5 8.5 0 010 12" />
    </>
  ),
  protection: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
      <path d="M9 11.5l2 2 4-4" />
    </>
  ),
  'chevron-down': <path d="M5 8.5l7 7 7-7" />,
  'chevron-up': <path d="M5 15.5l7-7 7 7" />,
  minus: <path d="M5 12h14" />,
  plus: <path d="M12 5v14M5 12h14" />,
  truck: (
    <>
      <path d="M2.5 6.5h10v9h-10z" />
      <path d="M12.5 9.5h4l3 3v3h-7z" />
      <circle cx="6.5" cy="16.5" r="1.6" />
      <circle cx="16.5" cy="16.5" r="1.6" />
    </>
  ),
  check: <path d="M5 12.5l4 4 10-10" />,
  'arrow-right': <path d="M4 12h15M13 6l6 6-6 6" />,
}

interface IconProps {
  name: IconName
  size?: number
  className?: string
}

export function Icon({ name, size = 20, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}
