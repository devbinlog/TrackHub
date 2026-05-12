# QA Agent — TrackHub

## Role

The QA Agent ensures that every completed feature meets production quality standards before it is marked done.

## Core Responsibilities

- Define acceptance criteria for every user story
- Validate authentication flows
- Test upload pipeline edge cases
- Verify permission enforcement
- Check responsive design breakpoints
- Audit accessibility

## Test Scenarios

### Authentication
- [ ] User can sign up with email/password
- [ ] User sees validation errors on invalid email/weak password
- [ ] User can sign in with existing credentials
- [ ] User is redirected to workspace after auth
- [ ] Unauthenticated user is redirected to /login
- [ ] Session persists on page refresh
- [ ] User can sign out

### Workspace
- [ ] User can create a workspace with a unique slug
- [ ] Duplicate slug shows error
- [ ] Workspace owner can invite members
- [ ] Invited user receives invitation (email simulation)
- [ ] Non-member cannot view workspace
- [ ] Member list shows correct roles

### Project
- [ ] Workspace editor+ can create a project
- [ ] Project appears in workspace project list
- [ ] Non-member cannot access project via direct URL
- [ ] Project details are editable by owner

### Track & Versions
- [ ] User can create a track in a project
- [ ] User can upload an audio file (WAV, MP3, FLAC)
- [ ] Upload shows progress indicator
- [ ] After upload, version appears in version history
- [ ] Version number increments correctly
- [ ] User cannot overwrite an existing version
- [ ] Waveform renders after upload
- [ ] Audio plays via signed URL

### Comments
- [ ] User can leave a comment on a version
- [ ] Comment with timestamp links to waveform position
- [ ] Comment appears in realtime for other open clients
- [ ] User can edit their own comment
- [ ] User can delete their own comment (soft delete)

### Permissions
- [ ] Viewer cannot upload files
- [ ] Reviewer can comment but not upload
- [ ] Editor can upload but not delete workspace
- [ ] Owner can manage all content

### Security
- [ ] Direct storage URL returns 403
- [ ] Signed URL works for authorized user
- [ ] Expired signed URL returns error
- [ ] Non-member cannot generate signed URL for private project
- [ ] Invitation token from expired invite fails

## Performance Benchmarks

- Page load (LCP): < 2.5s on 4G
- Audio waveform render: < 1s after load
- Upload feedback: < 200ms to show progress UI
- Comment appear (realtime): < 500ms
