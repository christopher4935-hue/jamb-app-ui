import { Card, PageTitle } from '../components/ui'

// DRAFT: have someone qualified check these, and add a contact address,
// before launch. Update them when accounts and payments are connected.
const DOCS = {
  privacy: {
    title: 'Privacy policy',
    sections: [
      ['What this version stores', 'Your subjects, theme, answers, results, bookmarks, streak and time spent are saved on this device only. They are not sent to us.'],
      ['Downloads and links', 'Questions are downloaded to your device and checked for updates when you are online. Sharing a score or reporting a question opens WhatsApp with a message you choose whether to send; if you send it, the receiver sees your number. Videos open on the site that hosts them, under its own privacy rules.'],
      ['Deleting your data', 'Clearing this site\u2019s data in your browser removes everything.'],
      ['Under 18', 'If you are under 18, use the app with a parent or guardian\u2019s permission.'],
      ['Changes', 'This policy will be updated before accounts or payments are switched on.'],
    ],
  },
  terms: {
    title: 'Terms of use',
    sections: [
      ['Practice only', 'Scores here are practice scores, not official JAMB results.'],
      ['Not JAMB', 'This app is not affiliated with or endorsed by the Joint Admissions and Matriculation Board.'],
      ['Content', 'Questions and explanations may contain mistakes. Check anything important against your textbooks.'],
      ['Fair use', 'Do not copy or resell the content, or try to disrupt the service.'],
    ],
  },
}

export default function Legal({ doc }) {
  const { title, sections } = DOCS[doc]
  return (
    <>
      <PageTitle back="/settings">{title}</PageTitle>
      <Card className="space-y-4">
        {sections.map(([heading, body]) => (
          <section key={heading}>
            <h2 className="text-sm font-bold">{heading}</h2>
            <p className="text-sm text-muted">{body}</p>
          </section>
        ))}
      </Card>
    </>
  )
}
