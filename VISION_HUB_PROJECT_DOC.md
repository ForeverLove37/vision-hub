# Vision Hub — Project Documentation

## Overview

Vision Hub is an AI-powered image processing and OCR SaaS platform. The frontend is a Next.js 16 App Router application that connects to a FastAPI backend for distributed vision AI tasks. Files are uploaded directly to Cloudflare R2 via presigned URLs, and task state is tracked in real time through Supabase Realtime subscriptions.

---

## Tech Stack

| Layer         | Technology                                      |
|---------------|--------------------------------------------------|
| Framework     | Next.js 16.1.6 (App Router), React 19, TypeScript 5 |
| Styling       | Tailwind CSS v4, `next-themes` (dark mode)       |
| Auth & DB     | Supabase (`@supabase/supabase-js` v2)            |
| HTTP Client   | Axios                                            |
| Icons         | `lucide-react`                                   |
| File Storage  | Cloudflare R2 (presigned PUT via backend)        |
| Backend API   | FastAPI (external, not in this repo)             |

---

## Project Structure

```
vision-hub-web/
├── app/
│   ├── layout.tsx              # Root layout, ThemeProvider wrapper
│   ├── page.tsx                # Landing page (public)
│   ├── login/
│   │   └── page.tsx            # Auth page (sign in / sign up)
│   ├── dashboard/
│   │   └── page.tsx            # Main tool UI (soft-gated)
│   └── admin/
│       └── page.tsx            # Admin panel (strictly protected)
├── components/
│   ├── Navbar.tsx              # Global navigation bar
│   ├── Dropzone.tsx            # Drag-and-drop file upload
│   ├── TaskStatus.tsx          # Real-time single task status
│   └── HistoryList.tsx         # Recent tasks list
├── hooks/
│   ├── useAuth.ts              # Session management hook
│   └── useTaskUpload.ts        # 3-step upload flow hook
├── lib/
│   ├── supabase.ts             # Supabase client singleton
│   └── uploadLogic.ts          # Legacy upload utility (unused)
├── providers/
│   └── ThemeProvider.tsx        # next-themes wrapper
├── tailwind.config.ts
├── tsconfig.json
├── postcss.config.mjs
├── next.config.ts
└── .env.local
```

---

## Routes

| Route        | Access          | Description                                                                 |
|--------------|-----------------|-----------------------------------------------------------------------------|
| `/`          | Public          | Landing page with hero section and feature highlights                       |
| `/login`     | Public          | Email/password sign in and sign up via Supabase Auth                        |
| `/dashboard` | Soft-gated      | Full tool UI visible to all; submit action requires authentication          |
| `/admin`     | Strictly gated  | Admin dashboard; access restricted by `NEXT_PUBLIC_ADMIN_EMAIL` env var     |

---

## Authentication

- **Provider:** Supabase Auth (email/password)
- **Hook:** `useAuth(redirectTo?)` — manages session state via `getSession()` and `onAuthStateChange`
- **Soft-gating (Dashboard):** Unauthenticated users can browse the UI, select files, and configure tasks. Clicking "Submit Task" without a session shows an inline auth prompt and a "Sign In" button that redirects to `/login?returnTo=/dashboard`.
- **Strict-gating (Admin):** On mount, checks if `user.email === NEXT_PUBLIC_ADMIN_EMAIL`. Unauthorized users are redirected to `/`.
- **Sign Out:** Calls `supabase.auth.signOut()` and redirects to `/login`.

---

## Upload & Task Flow

The upload follows a 3-step presigned URL pattern:

```
1. GET  /api/v1/get_upload_url?filename=<name>
   → { upload_url, file_key }

2. PUT  <upload_url>   (binary file body, with Axios onUploadProgress)
   → File lands in Cloudflare R2

3. POST /api/v1/submit_task
   Body: { file_key, task_type, instructions }
   → { task_id }
```

After submission, the frontend subscribes to Supabase Realtime on the `tasks` table filtered by `task_id`. The backend updates the row's `status` (`pending` → `processing` → `success`) and `result` JSON column. The UI reflects these changes live.

---

## Theming

- Implemented with `next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`)
- Tailwind `darkMode: 'class'` in `tailwind.config.ts`
- Design language follows Google AI Studio aesthetic: minimalist, flat, developer-centric
- Light mode: white/off-white backgrounds, subtle gray borders
- Dark mode: deep gray backgrounds (`#131314`, `#1e1e20`), light text, dark borders

---

## Components

### Navbar
Global sticky navigation. Displays "Vision Hub" logo link, Home/Dashboard nav links, conditional Admin link (admin users only), dark/light theme toggle, user email prefix, and sign-out button. Accepts `user` and `onSignOut` props.

### Dropzone
Drag-and-drop file upload zone. Accepts `image/*` and `.zip` files. Shows file info card when selected, upload progress bar during transfer. ZIP files are client-side limited to 10MB.

### TaskStatus
Subscribes to a single task via Supabase Realtime. Displays status icon (pending/processing/success/failed), progress info during processing, and a download link when results are ready.

### HistoryList
Fetches the 10 most recent tasks from Supabase, ordered by `created_at DESC`. Subscribes to all `tasks` table changes and re-fetches on any event. Shows task ID, timestamp, and status badge.

---

## Environment Variables

| Variable                       | Description                                    |
|--------------------------------|------------------------------------------------|
| `NEXT_PUBLIC_SUPABASE_URL`     | Supabase project URL                           |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`| Supabase public/anon key                       |
| `NEXT_PUBLIC_API_URL`          | FastAPI backend base URL                       |
| `NEXT_PUBLIC_ADMIN_EMAIL`      | Admin user email for access control (optional) |

---

## Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint
npm run lint
```

---

## Notes

- The `src/` directory contains a legacy Chinese-language prototype (`src/app/page.tsx`) and `lib/uploadLogic.ts`. These are not used by the active app routes and can be safely removed.
- The admin page uses placeholder data tables. These should be wired to Supabase queries once the `tasks` and user management schema is finalized.
- The `NEXT_PUBLIC_ADMIN_EMAIL` env var is not yet set in `.env.local` — add it to enable admin access control.
