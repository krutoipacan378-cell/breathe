const PATHS = {
  home: 'M4 11.2 12 4l8 7.2V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z',
  library: 'M3 9c3 0 3-4 6-4s3 4 6 4 3-4 6-4M3 18c3 0 3-4 6-4s3 4 6 4 3-4 6-4',
  create: 'M12 5v14M5 12h14',
  stats: 'M5 19v-5M12 19V5M19 19v-9',
  settings: 'M4 8h9M19 8h1M4 16h1M11 16h9M16 5.5v5M8 13.5v5',
  heart: 'M12 19.5S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3c0 5.7-8 10.2-8 10.2z',
  back: 'M14.5 5.5 8 12l6.5 6.5',
  close: 'M6 6l12 12M18 6 6 18',
  sound: 'M4 10v4h3.5L12 18V6L7.5 10zM15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10',
  minus: 'M6 12h12',
  edit: 'M5 19l.8-3.6L16 5.2l2.8 2.8L8.6 18.2z',
}

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 24, filled = false }: { name: IconName; size?: number; filled?: boolean }) {
  return (
    <svg
      aria-hidden width={size} height={size} viewBox="0 0 24 24" className="flex-none"
      fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.5}
      strokeLinecap="round" strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
