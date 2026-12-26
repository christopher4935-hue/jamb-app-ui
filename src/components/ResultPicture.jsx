import { useState } from 'react'
import { shareFile } from '../lib/files'
import { resultCard } from '../lib/resultCard'
import { Button } from './ui'

export default function ResultPicture({ score, title, subjects, finishedAt }) {
  const [status, setStatus] = useState('')
  const share = async () => {
    setStatus('')
    try {
      const picture = await resultCard({ score, title, subjects, date: new Date(finishedAt).toLocaleDateString() })
      const outcome = await shareFile('jamb-result.png', picture, `I scored ${score} on JAMB Prep.`)
      if (outcome === 'saved') setStatus('Picture saved to your downloads.')
    } catch {
      setStatus('Could not make the picture.')
    }
  }
  return (
    <>
      <Button variant="outline" className="mt-3" onClick={share}>Share result picture</Button>
      {status && <p role="status" className="mt-1 text-xs font-semibold">{status}</p>}
    </>
  )
}
