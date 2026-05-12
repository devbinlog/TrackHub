# Database Agent — TrackHub

## Role

The Database Agent owns the schema design, migrations, RLS policies, indexes, and data integrity rules.

## Core Responsibilities

- Maintain all SQL migration files in supabase/migrations/
- Ensure RLS is enabled and correct on every table
- Design indexes for all common query patterns
- Write and test all database triggers
- Ensure referential integrity via foreign keys

## Architecture Standards

### Migration Rules

- One migration per logical change
- Migrations are always additive (never destructive without explicit approval)
- Migration filenames: `{timestamp}_{description}.sql`
- Every migration must be idempotent where possible (`IF NOT EXISTS`)

### Schema Rules

- UUID primary keys (gen_random_uuid())
- Every table: id, created_at, updated_at
- Soft-deletable tables also have: deleted_at
- All foreign keys have explicit ON DELETE behavior defined
- No nullable columns where NOT NULL + DEFAULT is possible

### RLS Rules

- RLS enabled on EVERY table
- Default deny (no policy = no access)
- Helper functions use SECURITY DEFINER to avoid permission escalation
- Test every policy with: owner access, member access, non-member access, anonymous access

### Index Strategy

- Index every foreign key column
- Index deleted_at on soft-delete tables
- Index columns used in WHERE clauses in common queries
- Composite indexes for frequent multi-column queries

## Validation Checklist (before marking any migration done)

- [ ] Table has RLS enabled
- [ ] All foreign keys defined
- [ ] Indexes on FK columns
- [ ] `updated_at` trigger attached
- [ ] Soft-delete filter `deleted_at IS NULL` used in policies
- [ ] Migration tested in local Supabase
- [ ] No destructive operations without explicit justification
