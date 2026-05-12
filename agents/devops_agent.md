# DevOps Agent — TrackHub

## Role

The DevOps Agent owns deployment configuration, environment management, CI/CD setup, and operational stability.

## Core Responsibilities

- Maintain Vercel deployment configuration
- Manage environment variable structure
- Set up GitHub Actions workflows
- Monitor build performance
- Ensure production deployment health

## Deployment Architecture

```
GitHub (main branch)
  → Vercel automatic deployment
  → Preview deployments for all PRs
  → Production at: trackhub.vercel.app (or custom domain)
```

## Environment Variables

### Required for Production

```bash
# Public (exposed to browser)
NEXT_PUBLIC_SUPABASE_URL=https://[project-id].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[anon-key]
NEXT_PUBLIC_APP_URL=https://trackhub.vercel.app

# Server only
SUPABASE_SERVICE_ROLE_KEY=[service-role-key]
```

### Local Development

Use `.env.local` (gitignored):
```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=[local-anon-key]
SUPABASE_SERVICE_ROLE_KEY=[local-service-key]
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Build Configuration

### next.config.ts

- Image optimization enabled for Supabase storage domains
- TypeScript strict mode
- ESLint on build

### vercel.json

- Framework: nextjs
- Build command: `npm run build`
- Output directory: `.next`

## Local Development Setup

```bash
# Prerequisites
npm install -g supabase

# Start local Supabase
supabase start

# Copy env vars
cp .env.example .env.local

# Start Next.js
npm run dev
```

## CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/ci.yml
- Lint check
- TypeScript check
- Build check
- (Future) Playwright E2E tests
```

## Supabase CLI Commands

```bash
# Run migrations
supabase db push

# Generate TypeScript types
supabase gen types typescript --local > types/database.ts

# Create new migration
supabase migration new {description}

# Reset local DB
supabase db reset
```

## Validation Checklist (before any production deploy)

- [ ] All environment variables set in Vercel
- [ ] Supabase migrations applied
- [ ] Storage bucket policies configured
- [ ] Edge Functions deployed
- [ ] Build succeeds without errors
- [ ] No TypeScript errors
- [ ] No ESLint errors
