import { useEffect, useState } from 'react'

// The browser offers installation once, early, so keep the offer for Settings.
let installOffer = null
const listeners = new Set()
const notify = () => listeners.forEach((fn) => fn(installOffer))

export function setupPwa() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    installOffer = e
    notify()
  })
  if (import.meta.env.PROD && import.meta.env.MODE !== 'app' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
  }
}

export function useInstall() {
  const [offer, setOffer] = useState(installOffer)
  useEffect(() => {
    listeners.add(setOffer)
    return () => listeners.delete(setOffer)
  }, [])
  if (!offer) return null
  return async () => {
    await offer.prompt()
    installOffer = null
    notify()
  }
}

export function useOnline() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  return online
}
