# TrackHub
---

<img width="1023" height="1070" alt="메인1" src="https://github.com/user-attachments/assets/3d579e3c-a6a0-4f9d-b422-218bedff2169" />
<img width="1023" height="1070" alt="메인2" src="https://github.com/user-attachments/assets/569a93be-8fa1-4698-afdc-098daed972d9" />

--- 

음악 작업물을 위한 협업 저장소

TrackHub는 작곡가, 프로듀서, 세션 연주자, 믹싱 엔지니어 등 음악 제작에 참여하는 협업자들이 하나의 프로젝트 안에서 음악 파일을 안전하게 공유하고, 버전별로 관리하며, 작업 흐름을 기록할 수 있도록 설계된 음악 제작 협업 플랫폼입니다.

단순 파일 업로드 서비스가 아니라, 실제 음악 제작 workflow를 기반으로 설계된 구조 중심 협업 시스템을 목표로 합니다.

---

# 프로젝트 개요

기존 음악 작업 환경에서는 다음과 같은 문제가 반복적으로 발생합니다.

- 카카오톡, 이메일, 디스코드 기반 파일 공유
- 버전 충돌
- 대용량 파일 전달 문제
- 최신 파일 확인 어려움
- 협업 히스토리 관리 부재
- 저작권 및 보안 문제
- 작업 피드백 분산
- stem 및 mix 관리 비효율

TrackHub는 이러한 문제를 해결하기 위해 다음 구조를 중심으로 설계되었습니다.

- Workspace 기반 협업
- 프로젝트 단위 관리
- Track Version 시스템
- Role 기반 권한 제어
- Secure Audio Storage
- Timestamp Feedback
- Audio Preview Streaming
- Activity History Tracking

---

# 핵심 기능

## 1. Workspace 기반 협업 구조

사용자는 하나 이상의 Workspace를 생성할 수 있으며, 프로젝트별로 협업자를 초대할 수 있습니다.

```
Workspace
 └── Project
      └── Track
           └── Versions
```

---

## 2. 음악 파일 Version 관리

모든 업로드는 새로운 Version으로 생성됩니다.

기존 파일을 덮어쓰지 않으며, 모든 작업 기록은 immutable history 기반으로 관리됩니다.

예시:

```
v1 Demo
v2 Vocal Added
v3 Guitar Session Updated
v4 Mix Revised
v5 Mastered
```

---

## 3. Secure Collaboration

TrackHub는 음악 저작권 보호를 중요하게 생각합니다.

- Private Storage Bucket
- Signed URL 기반 접근
- Role-Based Access Control
- Row Level Security
- Secure Invite System

등을 기반으로 승인된 사용자만 접근 가능한 구조를 제공합니다.

---

## 4. Audio Preview 및 Waveform

사용자는 전체 파일 다운로드 없이 브라우저에서 바로 음악을 재생할 수 있습니다.

- Audio Streaming
- Waveform UI
- Timestamp Navigation
- Playback Interaction

등을 지원합니다.

---

## 5. Timestamp 기반 피드백

특정 시간 구간에 피드백을 남길 수 있습니다.

예시:

```
01:24  보컬이 기타에 묻히는 느낌입니다.
02:10  킥 low-end가 과합니다.
```

---

## 6. Activity History

프로젝트 내 모든 활동은 기록됩니다.

- 업로드
- 다운로드
- 초대
- 버전 생성
- 댓글 작성
- 권한 변경

등의 흐름을 Activity Log로 추적할 수 있습니다.

---

# 기술 스택

**Frontend**

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Zustand
- TanStack Query
- wavesurfer.js

**Backend / Infrastructure**

- Supabase Auth
- Supabase PostgreSQL
- Supabase Storage
- Supabase Realtime

**Deployment**

- GitHub
- Vercel

---

# 시스템 아키텍처

```
User
  ↓
Next.js Frontend
  ↓
Supabase Auth
  ↓
Supabase PostgreSQL
  ↓
Supabase Storage
  ↓
Supabase Realtime
```

---

# 핵심 데이터 구조

- `users`
- `workspaces`
- `workspace_members`
- `projects`
- `project_members`
- `tracks`
- `track_versions`
- `file_assets`
- `comments`
- `invitations`
- `activity_logs`

---

# Storage 구조

```
/workspaces/{workspaceId}/projects/{projectId}/tracks/{trackId}/versions/{versionId}/{fileName}
```

모든 업로드는 새로운 Version으로 저장되며, 기존 파일은 절대 overwrite 하지 않습니다.

---

# 권한 구조

| Role | 권한 |
|---|---|
| Owner | 전체 관리 |
| Admin | 프로젝트 및 트랙 관리 |
| Editor | 업로드 및 댓글 작성 |
| Viewer | 재생 및 다운로드 |

---

# 주요 페이지 구조

```
/
 /login
 /signup
 /dashboard

/workspaces/[workspaceSlug]
/workspaces/[workspaceSlug]/members
/workspaces/[workspaceSlug]/settings

/workspaces/[workspaceSlug]/projects/[projectId]
/workspaces/[workspaceSlug]/projects/[projectId]/tracks/[trackId]

/profile
/features
/pricing
/about
```

---

# 개발 철학

TrackHub는 단순 CRUD 기반 프로젝트가 아닙니다.

다음 요소를 중요하게 생각합니다.

- 음악 제작 workflow 중심 설계
- 구조 기반 시스템 설계
- 운영 안정성
- 보안 중심 설계
- 장기 확장성
- 협업 기록 관리
- 사용자 흐름 최적화

또한 미래 확장을 고려하여 다음 기능들을 염두에 두고 설계됩니다.

- Desktop Sync Client
- Background Upload
- Offline Workflow
- DAW Integration
- AI 기반 Tagging
- Waveform Analysis
- Real-time Collaboration

---

# 프로젝트 목표

TrackHub의 목표는 단순 파일 저장 플랫폼이 아니라:

> 음악 제작 workflow 전체를 관리할 수 있는 협업 운영 시스템

을 만드는 것입니다.

---

# 향후 확장 계획

**Desktop Client**

GitHub Desktop과 유사한 음악 작업 동기화 시스템 구축 예정

- 로컬 폴더 동기화
- Background Upload
- Offline Queue
- DAW Project Tracking
- Automatic Version Detection

**AI 기반 기능**

- BPM Detection
- Key Detection
- Auto Tagging
- Similar Version Comparison
- Stem Classification

---

# 로컬 개발 환경

```bash
# 의존성 설치
npm install

# 환경변수 설정
cp .env.example .env.local
# .env.local에 Supabase 프로젝트 키 입력

# 마이그레이션 실행
supabase db push

# 개발 서버 시작
npm run dev -- --port 3001
```

---

# 프로젝트 상태

현재 MVP 개발 진행 중

완료된 기능:

- [x] Auth (이메일/비밀번호)
- [x] Workspace 생성 및 관리
- [x] Project 생성 및 관리
- [x] Track 생성 및 버전 업로드
- [x] Audio Preview (Waveform)
- [x] Waveform 데이터 추출 및 저장
- [x] Timestamp Comments
- [x] Realtime 코멘트 구독
- [x] Activity Logs
- [x] Secure Collaboration (Signed URL, RLS)
- [x] 모바일 반응형
- [x] 공개 페이지 (/features, /pricing, /about)

예정:

- [ ] Supabase 프로젝트 생성 및 배포
- [ ] Vercel 연결

---

# 문서 구조

```
docs/
├── 00_project.md
├── 02_architecture.md
├── 03_database.md
├── 04_auth_policy.md
├── 05_storage_policy.md
├── 09_progress_log.md
└── design-references/
```

---

# 라이선스

Private Project

---

# 비전

TrackHub는 음악 제작자들을 위한:

- 안전한 저장소
- 협업 공간
- 버전 관리 시스템
- 제작 운영 플랫폼

을 목표로 합니다.

궁극적으로는 음악 제작 workflow를 구조화하고, 창작 과정 자체를 더 효율적으로 연결하는 플랫폼으로 발전시키고자 합니다.
