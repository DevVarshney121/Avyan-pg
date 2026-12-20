# Avyan Residency

Next.js, TypeScript, Tailwind CSS and Supabase property website and administration panel. The supplied reference PDFs and original media informed the layouts. The 126-page reference checklist is in [docs/screens.md](docs/screens.md).

## Local preview

Use Node.js 20.9 or later. Run `npm ci --ignore-scripts`, then `npm run dev`.

- Public website at [http://localhost:3000](http://localhost:3000)
- Admin UI preview at [http://localhost:3000/preview/admin](http://localhost:3000/preview/admin)
- Account UI preview at [http://localhost:3000/preview/account](http://localhost:3000/preview/account)

If the default port is occupied, use the port printed by Next.js. The preview routes are available only in development on localhost. They show reference content and do not save changes. The real admin routes remain protected.

## Demo panels

- User sign-in and registration are at `/demo/sign-in` and `/demo/signup`.
- Admin demo sign-in is at `/admin/sign-in`. Enter any username and password for the demo.
- The admin panel opens at `/demo/admin`. Use **View demo website** to see changes at `/demo/site`.
- Demo content, requests and profile details are stored in the current browser. Passwords are never stored. Demo sign-in does not grant access to Supabase or the protected admin panel.
- Demo media uploads use browser storage and are limited to 2 MB per file. Browser storage limits apply. Real uploads use Supabase Storage.
- The protected Supabase admin sign-in remains available at `/admin/login`. Customer Supabase sign-in is at `/sign-in`.

## Supabase setup

Copy `.env.example` to `.env.local` and set the project URL, publishable key and site origin. Keep secret and service-role keys out of the application environment. Apply the SQL migrations in `supabase/migrations` in filename order to the intended project. The migrations create content, request, profile, traffic and media storage policies.

The admin sign-in route is `/admin/sign-in`. Its username mapping is in `app/auth/actions.ts`. Provision the corresponding confirmed Supabase Auth user and grant its UUID membership in `public.admin_members` using a trusted database operator. Admin access also requires the membership check and database policies. The password is managed by Supabase Auth.

For customer authentication, configure the site origin and `/auth/callback` redirect in Supabase. Google login requires a Google OAuth client configured in Supabase. Email confirmation and recovery require a working email sender. These live settings have not been applied or tested in this workspace.

## Verification

Run `npm run typecheck` and `npm run build`. The checklist records reference review and remaining visual and backend testing. Live CRUD, email, Google login and admin authentication require a configured Supabase project. Vercel deployment requires the same environment variables and the intended production origin.
