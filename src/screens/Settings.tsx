import { useEffect, useState, type ReactNode } from 'react'
import { audio } from '../audio/AudioEngine'
import { Dialog } from '../components/Dialog'
import { RadioChips } from '../components/RadioChips'
import { Screen } from '../components/Screen'
import { SoundControls } from '../components/SoundControls'
import type { Step } from '../engine/types'
import { vibrate } from '../lib/haptics'
import { install, useInstallable } from '../lib/install'
import { customStore } from '../store/custom'
import { progressStore } from '../store/progress'
import { settingsStore, type Theme } from '../store/settings'

const CYCLE = 10
const previewStep = (kind: 'inhale' | 'exhale', from: number, to: number): Step => ({
  index: 0, kind, from, to, seconds: CYCLE / 2, label: '', open: false, rapid: false,
  round: 1, rounds: 1, ringOffset: 0, ringLength: CYCLE, nominalStart: 0, blockStart: false,
})

/** Вдох и выдох по кругу, пока человек подбирает громкость. */
function usePreview() {
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    const play = () => {
      audio.scheduleStep(previewStep('inhale', 0, 1), 0)
      audio.scheduleStep(previewStep('exhale', 1, 0), CYCLE / 2)
    }
    audio.open()
    play()
    const timer = setInterval(play, CYCLE * 1000)
    return () => {
      clearInterval(timer)
      audio.close()
    }
  }, [playing])
  return {
    playing,
    toggle: () => {
      audio.unlock()
      setPlaying((p) => !p)
    },
  }
}

export function Settings() {
  const { theme, haptics, motion } = settingsStore.use()
  const preview = usePreview()
  const installable = useInstallable()
  const [resetOpen, setResetOpen] = useState(false)
  const [resetDone, setResetDone] = useState(false)

  return (
    <Screen title="Настройки">
      <div className="mx-auto max-w-[640px]">
        <h1 className="title pt-4 lg:pt-6">Настройки</h1>

        <Group title="Тема">
          <RadioChips
            legend="Ночная или мягкая светлая" name="theme" value={theme}
            onChange={(value) => settingsStore.set({ theme: value as Theme })}
            options={[{ value: 'night', label: 'Ночь' }, { value: 'dawn', label: 'Рассвет' }]}
          />
        </Group>

        <Group title="Звук">
          <SoundControls />
          <button type="button" className="btn btn-quiet mt-4" aria-pressed={preview.playing} onClick={preview.toggle}>
            {preview.playing ? 'Остановить' : 'Послушать'}
          </button>
        </Group>

        <Group title="Ощущения">
          <Toggle
            label="Вибрация" hint="На смене фазы, если телефон поддерживает" checked={haptics}
            onChange={(on) => { settingsStore.set({ haptics: on }); if (on) vibrate(40) }}
          />
          <Toggle
            label="Меньше движения" hint="Орб не растёт, а становится ярче; фон замирает" checked={motion === 'reduced'}
            onChange={(on) => settingsStore.set({ motion: on ? 'reduced' : 'system' })}
          />
        </Group>

        <Group title="На телефон">
          <p className="text-secondary">
            Breathe работает без интернета. {installable ? '' : 'Открой меню браузера и выбери «На экран „Домой“».'}
          </p>
          {installable && <button type="button" className="btn btn-quiet mt-4" onClick={install}>Установить</button>}
        </Group>

        <Group title="Данные">
          <p className="text-secondary">История, свои практики и настройки хранятся только на этом устройстве.</p>
          <button type="button" className="btn btn-quiet mt-4 text-danger" onClick={() => setResetOpen(true)}>Сбросить данные</button>
          <p role="status" className={`small text-secondary ${resetDone ? 'mt-2' : ''}`}>{resetDone && 'Данные удалены.'}</p>
        </Group>
      </div>

      <Dialog open={resetOpen} onClose={() => setResetOpen(false)} title="Сбросить данные?">
        <p>Удалятся вся история, избранное, свои практики и настройки. Вернуть их не получится.</p>
        <div className="mt-7 grid gap-2">
          <button type="button" className="btn btn-primary" onClick={() => setResetOpen(false)}>Оставить</button>
          <button
            type="button" className="btn text-danger"
            onClick={() => {
              progressStore.reset()
              customStore.reset()
              settingsStore.reset()
              setResetOpen(false)
              setResetDone(true)
            }}
          >
            Сбросить данные
          </button>
        </div>
      </Dialog>
    </Screen>
  )
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-9">
    <h2 className="heading mb-3">{title}</h2>
    <div className="glass rounded-card p-5 md:p-7">{children}</div>
  </section>
)

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex min-h-14 items-center justify-between gap-5 py-2">
      <span>
        {label}
        <span className="small block text-muted">{hint}</span>
      </span>
      <input type="checkbox" role="switch" className="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}
