import { Header } from '@/components/header'
import { SiteFooter } from '@/components/public-ui'

export const metadata = { title: 'Privacy policy | Avyan Residency' }

export default function PrivacyPage() {
  return <><Header /><main className="content privacy-content">
    <h1>Privacy policy</h1>
    <p>Avyan Residency PG &amp; Hostel lets visitors view rooms, rates and facilities without an account. This policy describes how information is used when you choose to sign in.</p>
    <h2>Information we receive</h2>
    <p>When you create an email account, Supabase Auth processes your email address and password to authenticate you. If you choose Google sign-in, Google and Supabase provide your account identifier, email and basic profile information to establish your session. You can also choose to save your name and contact phone in your profile.</p>
    <h2>How information is used</h2>
    <p>We use account information to sign you in, maintain your session, display your profile and protect account and administrator pages. Supabase stores authentication and profile information. The site uses session cookies to keep you signed in. Vercel hosts the website and may process request and technical log information to operate it.</p>
    <h2>Your choices</h2>
    <p>You can browse without signing in, update your profile in My account, or sign out to end your browser session. Google account permissions can be managed in your Google Account settings. To ask about access or deletion of your account information, contact Avyan Residency at G Block, House 27, Alpha 2, Greater Noida 201310.</p>
  </main><SiteFooter/></>
}
