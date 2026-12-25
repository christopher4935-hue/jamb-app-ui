import { useState } from 'react'
import { Bookmark } from 'lucide-react'
import { getBookmarks, toggleBookmark } from '../data'

export default function BookmarkButton({ id, onChange }) {
  const [ids, setIds] = useState(getBookmarks)
  const on = ids.includes(id)
  return (
    <button type="button" aria-pressed={on} aria-label={on ? 'Remove bookmark' : 'Bookmark question'}
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${on ? 'text-accent' : 'text-muted'}`}
      onClick={() => {
        const next = toggleBookmark(id)
        setIds(next)
        onChange?.(next)
      }}>
      <Bookmark size={20} fill={on ? 'currentColor' : 'none'} />
    </button>
  )
}
