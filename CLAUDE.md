# AliAnn Care Platform

## What This Is
A care coordination platform for independent caregivers managing 1-3 workers. Built for AliAnn and Connie's care team.

## Tech Stack
- **Framework**: Next.js 16 (App Router, TypeScript)
- **UI**: shadcn/ui + Tailwind CSS
- **State**: React Context (AppProvider in `src/lib/app-state.tsx`) + localStorage
- **Database**: Supabase PostgreSQL (schema in `supabase/migrations/`)
- **Icons**: lucide-react
- **Notifications**: sonner

## Key Architecture Decisions
- **Local-first**: All data stored in localStorage via AppProvider. Supabase integration is prepared but not yet connected.
- **Single patient**: The app is purpose-built for Connie. Multi-patient support is a future feature.
- **Demo data**: Default state includes realistic demo data for Connie's care (medications, BP readings, incidents, shifts).

## Project Structure
```
src/
├── app/              # Pages (dashboard, client, log, team, messages, checklist, documents, settings, login)
├── components/
│   ├── ui/           # shadcn/ui base components
│   ├── layout/       # App shell, header, sidebar, bottom nav
│   ├── log/          # BP log, incidents, shift notes
│   ├── team/         # Schedule, roster, hours
│   ├── messages/     # Chat interface
│   ├── checklist/    # Daily care checklists
│   ├── documents/    # Document grid, upload
│   └── shared/       # Voice recorder, BP badge, caregiver avatar/switch, photo capture
├── lib/
│   ├── app-state.tsx # Global state context (useApp hook)
│   ├── constants.ts  # Default data, nav items, incident types
│   ├── utils.ts      # BP classification, date formatting, uid generation
│   └── supabase/     # Client, server, middleware setup
└── types/
    └── database.ts   # All TypeScript interfaces
```

## Commands
```bash
npm run dev    # Start dev server
npm run build  # Production build
```

## Conventions
- All page components use `"use client"` and wrap content in `<AppShell>`
- State access via `useApp()` hook
- Toast notifications via `toast()` from sonner
- Icons from lucide-react (not emojis in React components)
- Care theme: teal primary (#0F766E), violet accent (#7C3AED)
- BP classification: >=140/90 = HIGH (red), <90/60 = LOW (amber), else NORMAL (green)

## Node Version
Use Node 22 (fnm use 22.18.0). Node 26 nightly is incompatible with Next.js.
