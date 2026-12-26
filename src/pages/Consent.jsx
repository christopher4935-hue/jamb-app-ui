import { useState } from 'react'
import { Button, Card } from '../components/ui'
import { href } from '../lib/router'

export default function Consent({ onAgree }) {
  const [age, setAge] = useState('')
  const [agreed, setAgreed] = useState(false)
  const choice = (value, label) => (
    <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
      <input type="radio" name="age" className="h-4 w-4" checked={age === value} onChange={() => setAge(value)} />
      {label}
    </label>
  )
  return (
    <div className="mx-auto max-w-md space-y-3 p-4">
      <h1 className="text-xl font-black">Before you start</h1>
      <Card>
        <fieldset>
          <legend className="text-sm font-bold">Your age</legend>
          {choice('adult', 'I am 18 or older')}
          {choice('parent', 'I am under 18 and my parent or guardian allows me to use this app')}
        </fieldset>
      </Card>
      <Card>
        <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
          <input type="checkbox" className="h-4 w-4 shrink-0" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          I accept the terms of use and privacy policy
        </label>
        <p className="text-sm">
          <a className="font-bold text-brand" href={href('/terms')}>Read the terms</a>
          {' · '}
          <a className="font-bold text-brand" href={href('/privacy')}>Read the privacy policy</a>
        </p>
      </Card>
      <Button className="w-full" disabled={!age || !agreed} onClick={() => onAgree(age)}>Continue</Button>
    </div>
  )
}
