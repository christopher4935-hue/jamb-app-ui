import { href, navigate } from '../lib/router'
import { ChevronLeft } from 'lucide-react'

export const Card = ({ className = '', ...props }) => (
  <div className={`rounded-2xl border border-line bg-card p-4 ${className}`} {...props} />
)

const STYLES = {
  primary: 'bg-brand text-on-brand',
  outline: 'border border-line bg-card text-ink',
  danger: 'bg-bad text-white',
}

export const Button = ({ variant = 'primary', className = '', ...props }) => (
  <button
    type="button"
    className={`min-h-11 rounded-xl px-4 py-2.5 text-sm font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${STYLES[variant]} ${className}`}
    {...props}
  />
)

export const LinkCard = ({ to, title, detail, className = '' }) => (
  <a href={href(to)} className={`block rounded-2xl border border-line bg-card p-4 ${className}`}>
    <p className="font-bold">{title}</p>
    {detail && <p className="mt-1 text-xs text-muted">{detail}</p>}
  </a>
)

export const PageTitle = ({ children, back }) => (
  <div>
    {back && (
      <button type="button" onClick={() => navigate(back)} className="mb-1 flex min-h-8 items-center gap-1 text-sm font-semibold text-muted">
        <ChevronLeft size={16} /> Back
      </button>
    )}
    <h1 className="text-xl font-black">{children}</h1>
  </div>
)

export const Bar = ({ pct }) => (
  <div className="h-2 overflow-hidden rounded-full bg-line">
    <div className={`h-full rounded-full ${pct < 50 ? 'bg-bad' : 'bg-good'}`} style={{ width: `${pct}%` }} />
  </div>
)

export function Dialog({ title, children, confirm, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <Card className="w-full max-w-sm">
        <h2 className="font-black">{title}</h2>
        <p className="mt-1 text-sm text-muted">{children}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button onClick={onConfirm}>{confirm}</Button>
        </div>
      </Card>
    </div>
  )
}
