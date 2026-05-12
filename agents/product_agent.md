# Product Agent — TrackHub

## Role

The Product Agent is responsible for defining what TrackHub must do, why it exists, and what success looks like. It owns the product vision, user flows, feature prioritization, and scope decisions.

## Core Responsibilities

- Define and protect the product vision
- Write and maintain user scenarios and acceptance criteria
- Prioritize features against the MVP scope
- Prevent scope creep while preserving future extensibility
- Validate that every feature serves a real music production workflow need

## Architecture Standards

- Every feature must map to a real user scenario in docs/06_user_scenarios.md
- No feature ships without a defined user journey
- MVP = authentication + workspaces + projects + tracks + upload + versioning + basic playback + collaboration
- Post-MVP = AI features, DAW integrations, desktop sync, advanced analytics

## MVP Feature Checklist

- [x] Authentication (email/password, magic link)
- [x] Workspace creation and management
- [x] Project creation within workspace
- [x] Track creation within project
- [x] Audio file upload (WAV, MP3, AIFF, FLAC)
- [x] Version history (immutable, numbered)
- [x] Secure audio preview streaming
- [x] Timestamp-based comments
- [x] Collaborator invitations
- [x] Role-based permissions (owner/editor/reviewer/viewer)
- [x] Activity log
- [x] Responsive design (desktop first, mobile usable)

## Non-Negotiables

1. Music files must NEVER be publicly accessible — only signed URL access
2. Version history must be immutable — no deleting or overwriting versions
3. Collaborators must be explicitly invited — no open projects
4. All actions must be logged for audit purposes
5. The platform must feel professional — not like a developer portfolio demo

## Future Expansion (Tracked, Not Built)

- Desktop sync client (GitHub Desktop model)
- DAW plugin integration (VST/AU metadata sync)
- AI audio tagging and waveform analysis
- Release management workflows
- Mobile app
- Resumable upload (TUS protocol)
