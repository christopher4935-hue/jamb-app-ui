import { useState } from 'react'
import { downloadContent, fetchInfo } from '../data/content'
import { useAsync } from '../lib/useAsync'
import { Button, Card } from '../components/ui'
import { ErrorState, Loading } from '../components/States'

const size = (bytes) => (bytes < 1048576 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1048576).toFixed(1)} MB`)
const info = () => fetchInfo()

export default function Download() {
  const { loading, data, error, retry } = useAsync(info)
  const [percent, setPercent] = useState(null)
  const [failed, setFailed] = useState('')

  const start = async () => {
    setFailed('')
    setPercent(0)
    try {
      await downloadContent(data, setPercent)
    } catch (e) {
      setPercent(null)
      setFailed(e.message || 'The download stopped. Try again.')
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-3 p-4">
      <h1 className="text-xl font-black">Download resources</h1>
      <p className="text-sm text-muted">Download the questions once, then study without data. New questions download on their own when you are online.</p>
      {loading && <Loading />}
      {error && <ErrorState message="Turn on data for this first download." onRetry={retry} />}
      {data && (
        <Card className="space-y-3">
          <p className="text-sm font-bold">{data.questions} questions, {size(data.bytes)}</p>
          {percent === null
            ? <Button className="w-full" onClick={start}>Download questions</Button>
            : <p role="status" className="text-sm font-semibold">Downloading… {percent}%</p>}
          {failed && <p role="alert" className="text-sm font-semibold text-bad">{failed}</p>}
        </Card>
      )}
    </div>
  )
}
