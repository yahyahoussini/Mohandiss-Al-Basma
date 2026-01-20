# Setting Up New Supabase Database - "Mohandiss Al Basma"

This guide will help you set up your new Supabase database and switch the application to use it.

## Step 1: Get Your New Supabase Credentials

1. Go to https://supabase.com/dashboard
2. Select your "Mohandiss Al Basma" project
3. Navigate to **Settings** → **API**
4. Copy the following values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **Anon public Key** (the `anon public` key under Project API keys)
   - **Project ID** (the first part of your URL, e.g., `xxxxx`)

## Step 2: Run the Database Setup Script

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `supabase/migrations/00_complete_database_setup.sql`
4. Paste it into the SQL Editor
5. Click **Run** (or press Ctrl+Enter)

**What this does:**
- Creates all database tables (profiles, posts, events, missions, etc.)
- Sets up Row Level Security (RLS) policies
- Creates necessary functions and triggers
- Sets up performance indices
- Creates the storage bucket for images

## Step 3: Configure Authentication

1. In Supabase dashboard, go to **Authentication** → **Providers**
2. Enable **Email** provider
3. Configure email templates (optional but recommended):
   - Go to **Authentication** → **Email Templates**
   - Customize the signup and password reset templates

## Step 4: Update Environment Variables

Once you have your credentials, provide them to update the `.env` file:

```env
VITE_SUPABASE_PROJECT_ID="your_new_project_id"
VITE_SUPABASE_PUBLISHABLE_KEY="your_new_anon_key"
VITE_SUPABASE_URL="your_new_project_url"
```

**I will update the .env file for you once you provide these values.**

## Step 5: Restart the Development Server

After updating the .env file, restart your dev server:
```bash
# Stop the current dev server (Ctrl+C)
npm run dev
```

## Step 6: Create Your First Admin User

1. Open the app in your browser (http://localhost:5173 or http://localhost:8080)
2. Sign up with your email
3. In Supabase dashboard, go to **Authentication** → **Users**
4. Find your user and copy the UUID
5. Go to **SQL Editor** and run:

```sql
-- Replace 'your-user-uuid-here' with your actual UUID
UPDATE public.profiles
SET status = 'active'
WHERE id = 'your-user-uuid-here';

UPDATE public.user_roles
SET role = 'bureau'
WHERE user_id = 'your-user-uuid-here';
```

## Verification Checklist

After setup, verify everything works:

- [ ] Can sign up new users
- [ ] Can log in
- [ ] Dashboard loads without errors
- [ ] Can view profiles
- [ ] Bureau users can access admin features
- [ ] Storage works (can upload avatars)

## Troubleshooting

**Issue: "Failed to fetch" errors**
- Check that your .env file has the correct credentials
- Restart the dev server
- Clear browser cache

**Issue: Permission denied errors**
- Run the admin user SQL commands above
- Check that RLS policies are installed

**Issue: Can't upload images**
- Verify the storage bucket was created
- Check storage policies in Supabase dashboard

## What Gets Migrated?

The setup script creates:
- ✅ 10 tables (profiles, posts, events, missions, etc.)
- ✅ 5 custom enum types
- ✅ 30+ RLS security policies
- ✅ 7 database functions
- ✅ 9 triggers for automation
- ✅ 15 performance indices
- ✅ 1 storage bucket with policies

## Ready to Switch!

Once you provide your new Supabase credentials, I'll:
1. Update the `.env` file
2. Verify the connection works
3. Help you create your first admin user

**Please provide your new Supabase credentials:**
- Project URL
- Anon/Public Key  
- Project ID
