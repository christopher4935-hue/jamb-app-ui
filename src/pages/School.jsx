import { Button, Card, LinkCard, PageTitle } from '../components/ui'
import { Empty } from '../components/States'

// Screens only: joining, classes and reports start working with the database.
export function School() {
  return (
    <>
      <PageTitle back="/">My school</PageTitle>
      <Card className="space-y-2">
        <label className="block text-sm font-semibold">School code
          <input className="mt-1 w-full rounded-lg border border-line bg-card px-3 py-2" placeholder="Ask your teacher" />
        </label>
        <Button disabled>Join school</Button>
        <p className="text-xs text-muted">Joining opens once accounts are connected.</p>
      </Card>
      <LinkCard to="/teacher" title="Teacher view" detail="Preview of the class dashboard" />
    </>
  )
}

export function Teacher() {
  return (
    <>
      <PageTitle back="/school">Class dashboard</PageTitle>
      <div className="grid grid-cols-2 gap-3">
        {['Students', 'Active this week', 'Average score', 'Mocks completed'].map((label) => (
          <Card key={label}>
            <p className="text-xs text-muted">{label}</p>
            <p className="text-2xl font-black">—</p>
          </Card>
        ))}
      </div>
      <h2 className="font-bold">Students and weak topics</h2>
      <Empty>Your class appears here once students can join.</Empty>
      <Button className="w-full" disabled>Assign a mock test</Button>
      <Button variant="outline" className="w-full" disabled>Weekly report</Button>
    </>
  )
}
