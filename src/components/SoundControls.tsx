import { SOUND_LABELS, setSound, settingsStore, type SoundId } from '../store/settings'

const IDS = Object.keys(SOUND_LABELS) as SoundId[]

/** Выключатель и громкость каждого звука. */
export function SoundControls() {
  const { sounds } = settingsStore.use()
  return (
    <ul className="grid gap-4">
      {IDS.map((id) => {
        const { on, volume } = sounds[id]
        const percent = Math.round(volume * 100)
        return (
          <li key={id}>
            <label className="flex min-h-11 items-center justify-between gap-4">
              <span>{SOUND_LABELS[id]}</span>
              <input
                type="checkbox" role="switch" className="switch" checked={on}
                onChange={(e) => setSound(id, { on: e.target.checked })}
              />
            </label>
            <input
              type="range" className="slider transition-opacity duration-300" min={0} max={100} step={5} value={percent}
              aria-label={`Громкость: ${SOUND_LABELS[id]}`} aria-valuetext={`${percent}%`}
              style={{ '--v': `${percent}%`, opacity: on ? 1 : 0.5 } as React.CSSProperties}
              onChange={(e) => setSound(id, { volume: Number(e.target.value) / 100, on: true })}
            />
          </li>
        )
      })}
    </ul>
  )
}
