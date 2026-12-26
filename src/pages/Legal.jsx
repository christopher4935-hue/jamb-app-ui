import { load } from '../lib/storage'
import { CONTACT } from '../appConfig'
import { Card, PageTitle } from '../components/ui'

// DRAFT: have someone qualified check these before launch, set CONTACT in
// appConfig.js, and update them when accounts and payments are connected.
const DOCS = {
  privacy: {
    title: 'Privacy policy',
    sections: [
      ['What the app stores', 'Your subjects, settings, age confirmation, answers, results, bookmarks, streak, target score and time spent are saved on your device only. We do not receive them. There is no account.'],
      ['Backups', 'If you make a backup, the file holds your progress. It goes only where you choose to save or send it.'],
      ['Downloads and links', 'Questions are saved on your device and checked for updates when you are online. The server that sends them can see ordinary connection details such as your IP address.'],
      ['WhatsApp and videos', 'Sharing, feedback and reports open WhatsApp with a message you choose whether to send; whoever receives it sees your number. Videos open on the site that hosts them, under its own privacy rules.'],
      ['Reminders', 'A study reminder, if you turn it on, is set on your phone. Nothing is sent to us.'],
      ['Deleting your data', 'Uninstalling the app, or clearing its storage, removes what is saved on the device. Delete any backup files you made.'],
      ['Under 18', 'If you are under 18, you need a parent or guardian’s permission to use the app. A parent or guardian can remove the data as described above.'],
      ['Changes', 'This policy will be updated before accounts or payments are switched on.'],
      ...(CONTACT ? [['Contact', CONTACT]] : []),
    ],
  },
  terms: {
    title: 'Terms of use',
    sections: [
      ['Practice only', 'Scores here are practice scores, not official JAMB results. The aggregate calculator is a guide; your school’s method decides.'],
      ['Not JAMB', 'This app is not affiliated with or endorsed by the Joint Admissions and Matriculation Board.'],
      ['Content', 'Questions and explanations may contain mistakes. Check anything important against your textbooks.'],
      ['Under 18', 'You may use the app only with a parent or guardian’s permission.'],
      ['Fair use', 'Do not copy or resell the content, or try to disrupt the service.'],
    ],
  },
}

export default function Legal({ doc }) {
  const agreed = load('jamb_consent', null)
  const { title, sections } = DOCS[doc]
  return (
    <>
      <PageTitle back={agreed ? '/settings' : '/'}>{title}</PageTitle>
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
