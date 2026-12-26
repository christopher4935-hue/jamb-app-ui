import { IS_APP, LIVE_SITE } from '../appConfig'
import { content } from '../data/content'

export const whatsAppLink = (number, message) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`
// WhatsApp needs the country code: 0803… becomes 234803…
export const toWhatsApp = (number) => number.replace(/\D/g, '').replace(/^0/, '234')

export function ShareButton({ message }) {
  const site = LIVE_SITE || (IS_APP ? '' : window.location.origin)
  return (
    <a href={whatsAppLink('', `${message} ${site}`.trim())} target="_blank" rel="noreferrer"
      className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-bold">
      Share on WhatsApp
    </a>
  )
}

// Appears once a report number is set in the admin panel.
export function ReportLink({ question }) {
  const number = toWhatsApp(content().settings?.reportNumber ?? '')
  if (!number) return null
  const message = `JAMB Prep: problem with question ${question.id} (${question.subject}, ${question.topic}).\n"${question.text.slice(0, 120)}"\nWhat is wrong: `
  return (
    <a href={whatsAppLink(number, message)} target="_blank" rel="noreferrer" className="mt-1 block min-h-8 py-1.5 text-xs font-semibold text-muted underline">
      Report a problem with this question
    </a>
  )
}
