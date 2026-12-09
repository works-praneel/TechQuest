# Supabase Deployment Guide

## Overview
This guide covers deploying the TechQuest Supabase backend including database migrations, RLS policies, and configuration for production.

## Prerequisites
- Supabase CLI installed (`npm install -g supabase`)
- Supabase project created at https://supabase.com/dashboard
- Node.js 20+ and pnpm 9+

## Local Development

### Start Local Supabase Stack
```bash
cd d:\TechQuest
supabase start
```

This starts:
- PostgreSQL on port 54322
- Supabase API on port 54321
- Studio on port 54323
- Inbucket (email testing) on port 54324
- Auth on port 54326

### Apply Migrations Locally
```bash
supabase db reset
```

Or apply individually:
```bash
supabase migration up
```

### Access Local Studio
Open http://localhost:54323 in your browser.

## Production Deployment

### 1. Link to Supabase Project
```bash
supabase link --project-ref YOUR_PROJECT_REF
```

### 2. Push Migrations to Production
```bash
supabase db push
```

This applies all 4 migrations in order:
1. `20241205000001_initial_schema.sql` - Core tables (profiles, subjects, skill_nodes)
2. `20241205000002_progression_lives.sql` - User progression and lives tables
3. `20241205000003_hints_sessions.sql` - Hints and game sessions tables
4. `20241205000004_rls_triggers.sql` - RLS policies and triggers

### 3. Configure Production Secrets
In Supabase Dashboard > Settings > API:
- Copy `Project URL` → `VITE_SUPABASE_URL`
- Copy `anon` public key → `VITE_SUPABASE_ANON_KEY`

In Supabase Dashboard > Settings > Database:
- Copy connection string for migrations

### 4. Configure Auth Providers
In Supabase Dashboard > Authentication > Providers:
- Enable Email (default)
- Enable Google OAuth (add Client ID/Secret)
- Enable GitHub OAuth (add Client ID/Secret)
- Enable Microsoft OAuth (add Client ID/Secret)
- Enable Discord OAuth (add Client ID/Secret)

Add redirect URLs:
- `https://your-domain.com/auth/callback`
- `tauri://localhost` (for desktop app)
- `capacitor://localhost` (for mobile app)

### 5. Configure SMTP (Production Emails)
In Supabase Dashboard > Authentication > SMTP Settings:
- Host: your SMTP host (e.g., smtp.sendgrid.net)
- Port: 587
- User: apikey (for SendGrid)
- Pass: your API key
- Sender: noreply@your-domain.com

## Environment Variables

### Desktop App (.env)
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Web App (.env)
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Database Schema Summary

### Core Tables
| Table | Description |
|-------|-------------|
| `profiles` | User profiles linked to auth.users |
| `subjects` | Learning subjects (Blockchain, IoT, etc.) |
| `skill_nodes` | Individual learning nodes per subject |
| `user_progression` | User progress per subject (XP, level, wallet) |
| `node_progress` | Per-node progress (status, score, mastery) |
| `user_lives` | Lives/hearts system per subject |
| `user_hints` | Unlocked hints per node |
| `game_sessions` | Auto-saved game sessions |
| `achievements` | Achievement definitions |
| `user_achievements` | User-earned achievements |

### Key Features
- **RLS Enabled**: All tables have Row Level Security
- **Auto-profile creation**: Trigger on auth.users insert
- **Updated_at triggers**: Automatic timestamp updates
- **Foreign keys**: Proper referential integrity
- **Indexes**: Optimized for common query patterns

## Verification Checklist

After deployment, verify:

- [ ] All 4 migrations applied successfully
- [ ] RLS policies active (check in Dashboard > Authentication > Policies)
- [ ] Auth providers working (test login with each)
- [ ] Email confirmations working (check inbucket locally)
- [ ] Real-time subscriptions working (test in Studio)
- [ ] Desktop app connects to production Supabase
- [ ] Web app connects to production Supabase

## Troubleshooting

### Migration Fails
```bash
# Check migration status
supabase migration list

# Reset and reapply
supabase db reset --linked
```

### RLS Issues
```sql
-- Test policy manually in SQL Editor
SELECT * FROM profiles WHERE auth.uid() = id;
```

### Auth Redirect Issues
- Verify redirect URLs in Auth settings match exactly
- Check for trailing slashes
- Ensure HTTPS in production

## Rollback Procedure

If needed, rollback migrations:
```bash
supabase migration down 20241205000004_rls_triggers
supabase migration down 20241205000003_hints_sessions
# etc.
```

## Monitoring

- **Database**: Dashboard > Database > Logs
- **Auth**: Dashboard > Authentication > Logs
- **Realtime**: Dashboard > Realtime > Logs
- **API**: Dashboard > API > Logs

Set up alerts for:
- High error rates
- Connection pool exhaustion
- Storage limits approaching