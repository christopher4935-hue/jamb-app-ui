// A daily notification, in the Android app only: a website cannot schedule one.
import { load, save } from './storage'

const ID = 1
export const getReminder = () => load('jamb_reminder', { on: false, time: '18:00' })

export async function setReminder({ on, time }) {
  const { LocalNotifications } = await import('@capacitor/local-notifications')
  await LocalNotifications.cancel({ notifications: [{ id: ID }] })
  if (on) {
    const { display } = await LocalNotifications.requestPermissions()
    if (display !== 'granted') throw new Error('Allow notifications for JAMB Prep in your phone settings.')
    const [hour, minute] = time.split(':').map(Number)
    await LocalNotifications.schedule({
      notifications: [{
        id: ID,
        title: 'Time to study',
        body: 'Your daily JAMB challenge is waiting.',
        schedule: { on: { hour, minute }, allowWhileIdle: true },
      }],
    })
  }
  save('jamb_reminder', { on, time })
}
