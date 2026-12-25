// Small hash router: refresh and back work on any static host, no server rules.
import { useEffect, useState } from 'react'

const read = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)

export const href = (path) => `#${path}`

export function navigate(path, { replace = false } = {}) {
  if (replace) window.location.replace(href(path))
  else window.location.hash = path
}

export function useRoute() {
  const [parts, setParts] = useState(read)
  useEffect(() => {
    const onChange = () => {
      setParts(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return parts
}
