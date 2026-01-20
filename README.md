# Supabase Test UI

A minimal Next.js + Supabase test UI to validate backend behavior.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file in the root directory:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**Note:** The `SUPABASE_SERVICE_ROLE_KEY` is required for the admin features (fetching user emails). 
You can find it in your Supabase project settings under API → Service Role Key.
**⚠️ Keep this key secret - never commit it to version control!**

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Pages

### `/login`
- Email and password login
- Redirects to `/dashboard` on success

### `/dashboard`
- Shows logged-in user email
- Displays profile information (role, status)
- Sign out button
- "Manage Users" button (only visible for superadmin)

### `/users` (Superadmin only)
- Shows "Access Denied" for non-superadmin users
- For superadmin:
  - Table of all users (email, role, status)
  - Dropdowns to update role and status
  - Changes are saved immediately via Supabase

## Backend Requirements

This UI expects:
- Supabase Auth configured (email + password)
- `profiles` table linked to `auth.users`
- Roles: `superadmin`, `admin`, `finance`, `ops`, `viewer`
- Row Level Security (RLS) policies:
  - Normal users can read only their own profile
  - Superadmin can read and update all profiles
- Profile auto-created on user signup via trigger

## Notes

- All permissions rely on Supabase RLS (no custom backend APIs)
- RLS is NOT bypassed
- UI is minimal and functional for testing purposes only

