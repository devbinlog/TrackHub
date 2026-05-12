# TrackHub — Project Overview

## What is TrackHub?

TrackHub is a secure, GitHub-like collaboration platform for music production workflows.

It gives musicians, producers, engineers, session players, composers, and collaborators a professional environment to:

- Upload and version-control music files
- Review revisions with timestamp comments
- Collaborate privately in workspace-scoped projects
- Stream audio previews securely
- Organize production pipelines with structured track history
- Manage permissions with role-based access

## Core Philosophy

Music files are intellectual property. TrackHub treats every upload as immutable. Every new version of a track creates a permanent, traceable record — like a git commit for audio.

This platform is built to feel like:
**GitHub + Dropbox + professional music production workflow management**

## Target Users

- Independent music producers
- Studio engineers
- Session musicians
- Film/TV composers
- Record label A&R teams
- Sound designers
- Game audio teams
- Podcast production teams

## Design Direction

TrackHub is dark-mode-native. Inspired by:
- Linear (dark precision engineering, Inter Variable, indigo-violet system)
- Spotify (immersive dark, content-first, audio-focused UI)
- Notion (structured workspace organization)
- Figma (collaborative review workflows)

The visual language is:
- Near-black canvas backgrounds
- Single brand accent: deep violet-teal
- Inter Variable typography
- Cinematic, minimal, professional

## Brand Color System

- Background Deep: `#0a0a0b`
- Background Panel: `#111114`
- Surface Elevated: `#1a1a1f`
- Surface Interactive: `#242428`
- Brand Accent: `#7c6af7` (violet)
- Brand Accent Hover: `#9585ff`
- Brand Dim: `#3d3580`
- Text Primary: `#f2f2f4`
- Text Secondary: `#b8b8c4`
- Text Muted: `#6b6b7a`
- Border Subtle: `rgba(255,255,255,0.06)`
- Border Standard: `rgba(255,255,255,0.10)`

## Repository Structure

```
trackhub/
├── app/                   - Next.js App Router pages
├── components/            - Reusable UI components
│   ├── ui/                - shadcn base components
│   ├── layout/            - Shell, sidebar, nav
│   ├── workspace/         - Workspace-specific UI
│   ├── project/           - Project management UI
│   ├── track/             - Track and version UI
│   ├── audio/             - Player, waveform, upload
│   ├── auth/              - Auth forms, guards
│   └── shared/            - Cross-feature shared components
├── lib/                   - Core utilities and services
├── hooks/                 - Custom React hooks
├── stores/                - Zustand state stores
├── types/                 - TypeScript type definitions
├── constants/             - Application constants
├── styles/                - Global CSS and theme
├── supabase/              - Database and backend
│   ├── migrations/        - SQL migration files
│   ├── functions/         - Edge Functions
│   └── seed.sql           - Development seed data
├── docs/                  - All project documentation
├── agents/                - Agent definition files
├── scripts/               - Build and maintenance scripts
└── tests/                 - Test suites
```

## Current Status

See `docs/09_progress_log.md` for full status.
