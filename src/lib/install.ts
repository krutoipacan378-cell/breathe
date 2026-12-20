import { useSyncExternalStore } from 'react'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<unknown>
}

let pending: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
const update = (event: InstallPromptEvent | null) => {
  pending = event
  listeners.forEach((l) => l())
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  update(event as InstallPromptEvent)
})
window.addEventListener('appinstalled', () => update(null))

export const useInstallable = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => pending !== null,
  )

export function install() {
  void pending?.prompt()
  update(null)
}
