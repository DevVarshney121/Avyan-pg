# Avyan Residency authentication

A Next.js App Router scaffold for customer and administrator sign-in using Supabase Auth. The workspace started empty. The public home and account screens follow the supplied references. Property management and request storage remain to be connected.

## Setup

1. Create or select a Supabase project and copy its Project URL and publishable key.
2. Copy `.env.example` to `.env.local` and replace the values. Set `SITE_URL` to the exact origin of the deployed app in production. Configure these values before building.
3. In Supabase Authentication → URL Configuration, set the Site URL and allow the app's `/auth/callback` redirect URLs. For local development allow `http://localhost:3000/auth/callback**`. Add the equivalent production origin and callback path. Enable email/password authentication and email confirmation.
4. Apply the SQL in `supabase/migrations/20261220090701_admin_membership.sql` using the SQL Editor, or link your project with the Supabase CLI and run `supabase db push`.
5. Run `npm ci`, then `npm run dev`. Open http://localhost:3000.

Use Node.js 20.9 or later. Use the Supabase publishable key. Never put a secret or service-role key in the app's environment. The older `NEXT_PUBLIC_` variable names remain supported as fallbacks.

## Routes

- `/sign-in`, `/create-account`, `/reset-password` provide customer authentication.
- `/account`, `/account/profile`, `/account/requests` require a verified session.
- `/admin/sign-in` and `/admin` provide admin sign-in and a protected overview.
- `/auth/callback` exchanges the confirmation or recovery code for a session. The recovery flow opens `/reset-password/update`.

The server validates users with Supabase Auth. The admin page also checks a confirmed email and a membership in `admin_members`. Row level security allows members to read only their own membership. The app exposes no membership write endpoint.

Public visitors can browse the home page, room rates and facilities without signing in. The header shows Sign in for visitors and My account for signed-in users. Admin sign-in is available directly at `/admin/sign-in` and uses the configured admin username. The username maps to a dedicated Supabase Auth identity in the server action. Change that mapping and provision the corresponding confirmed Auth user and membership when rotating the identity.

## Google sign-in

Create a Google Auth Platform Web application OAuth client. Set the authorized JavaScript origin to the app origin and the redirect URI to the Supabase project's `/auth/v1/callback` URL. Enter the client ID and secret in Supabase Authentication → Sign In / Providers → Google. The app's `/auth/callback**` URL must be allowed in Supabase URL Configuration. The button reports when Google is unavailable until the provider is configured.

## Email delivery

For public email registration and password recovery, configure a custom SMTP provider in Supabase Authentication → SMTP Settings. The built-in email service has a low rate limit and restricts recipients to organization members. Keep email confirmation enabled.

## Grant admin access

After the intended user has registered and confirmed their email, a trusted database operator can run the following in the SQL Editor, replacing the email.

```sql
insert into public.admin_members (user_id)
select id from auth.users
where email = 'admin@example.com' and email_confirmed_at is not null
on conflict do nothing;
```

To revoke access, delete the relevant membership in the SQL Editor. Protect future admin data with database policies as well as server-side checks. Do not use user-editable metadata for authorization.

## Verification

Run `npm run typecheck` and `npm run build`. With a configured project, verify signup and email confirmation, sign-in, password reset, profile updates, sign-out, and access to `/admin` with both a member and a non-member. Email links using PKCE should be opened in the browser that initiated the flow. The request history and admin statistics are placeholders until the corresponding data features are connected.
