import { useState } from 'react'
import { PageTitle } from '../components/ui'
import { Empty } from '../components/States'

const BOARDS = ['National', 'School', 'Weekly', 'Subject', 'Friends']

export default function Leaderboard() {
  const [board, setBoard] = useState(BOARDS[0])
  return (
    <>
      <PageTitle back="/">Leaderboard</PageTitle>
      <div className="flex flex-wrap gap-2">
        {BOARDS.map((b) => (
          <button key={b} type="button" aria-pressed={b === board} onClick={() => setBoard(b)}
            className={`min-h-10 rounded-full px-4 text-sm font-bold ${b === board ? 'bg-brand text-on-brand' : 'border border-line'}`}>
            {b}
          </button>
        ))}
      </div>
      <Empty>The {board.toLowerCase()} ranking appears once accounts are connected.</Empty>
    </>
  )
}
