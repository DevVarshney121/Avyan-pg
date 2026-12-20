import Link from 'next/link'
import { Icon } from './icon'
import { InstallButton } from './install-button'
export function RequestSentPage({ type }: { type?: string }) {
  return <main className="site-main centered-page"><div className="soft-card"><Icon name="list"/>
    <h1>Request sent</h1><p>{type === 'visit' ? 'The PG team will contact you to confirm your visit.' : 'The PG team will contact you about your enquiry.'}</p>
    <Link className="pill primary" href="/">Back to home</Link></div></main>
}
export function InstallPage() {
  return <main className="site-main form-page"><h1>Install Avyan Residency</h1>
    <p className="muted">Add the website to your home screen for quick access.</p>
    <InstallButton/><div className="soft-card"><h2>On iPhone or iPad</h2><p>Open this site in Safari, tap Share, then Add to Home Screen.</p></div>
    <div className="soft-card"><h2>On Android</h2><p>Open the browser menu and choose Install app or Add to Home screen.</p></div>
  </main>
}
