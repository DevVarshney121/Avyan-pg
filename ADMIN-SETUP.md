# Avyan PG — Backend & Isolated Admin Panel Guide

## Architecture
- **Public Website (`/`)**: Dynamic Vite + React app connected to Supabase (`Avyan pg`).
- **Admin Panel (`/admin`)**: Completely separate Vite + React app in the same repository, designed to be deployed on a **separate URL/domain** (e.g., `admin-avyan-pg.vercel.app`) so admin routes are never exposed on the public website.
- **Database & Auth**: Supabase project `Avyan pg` under `avyanpg@gmail.com`. Row Level Security (RLS) restricts all writes and enquiry/traffic reads strictly to `avyanpg@gmail.com`.
- **Keep-Alive**: `.github/workflows/supabase-keepalive.yml` pings Supabase every 3 days so the database never sleeps.

## Deploying Separately (Recommended for Security)
1. **Public Site**: Deploy root directory (`.`) with build command `npm run build` and output directory `dist`.
2. **Admin Panel**: Create a second project on Vercel/Netlify pointing to the **same Git repo**, set **Root Directory** to `admin`, build command `npm run build`, output directory `dist`.
3. **First-time Admin Login**: Open your Admin Panel URL, click **First-time Setup**, and create a password for `avyanpg@gmail.com` (or use **Use Email Link** for passwordless login).
