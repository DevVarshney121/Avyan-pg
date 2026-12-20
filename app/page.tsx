import Link from 'next/link'
import { Header } from '@/components/header'

export default function Home() {
  return <><Header /><main className="home">
    <section className="hero">
      <div><h1>Alpha 2, Greater Noida</h1>
        <p className="muted">G Block, House 27 · 201310</p>
        <div className="list">
          <div>Double sharing <span>₹15,000–16,000 / month</span></div>
          <div>Triple sharing <span>₹13,500–14,000 / month</span></div>
          <div>Yearly double <span>₹1,80,000 / year</span></div>
          <div>Yearly triple <span>₹1,62,000–1,68,000 / year</span></div>
        </div>
        <div className="actions"><Link className="button primary" href="/account">My account</Link>
          <Link className="button" href="/sign-in">Sign in</Link></div>
      </div>
      <div className="room-image" role="img" aria-label="Room at Avyan Residency" />
    </section>
    <h2>Facilities</h2>
    <div className="facilities">{['3 meals a day', 'AC', 'Geyser', 'Almirah', 'Study table', 'CCTV cameras', 'Parking', 'College service'].map(x => <span key={x}>{x}</span>)}</div>
  </main></>
}
