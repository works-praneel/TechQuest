# TechQuest Production-Grade Implementation Plan

## Executive Summary
Transform TechQuest from a prototype into a professional-grade, cross-platform learning platform with zero scope for errors. This plan addresses all 6 roadmap items with concrete, implementable tasks.

---

## Current State Analysis

### ✅ Already Implemented
- Monorepo with Turborepo + pnpm workspaces
- Three apps: Web (Vite/React), Desktop (Tauri), Mobile (Capacitor)
- Shared UI package (`@techquest/ui`) with design tokens & basic components
- Shared types package (`@techquest/shared`) with validation & XP logic
- Core packages in Rust (progression, lives, hints, session, storage)
- IndexedDB offline-first storage with conflict resolution engine
- Supabase integration with real-time subscriptions
- Zustand stores for client state management
- Database schema with RLS policies and triggers
- Basic unit tests for XP calculation

### ⚠️ Issues to Fix
1. **UI Duplication**: Mobile app has duplicate Button/Card/Badge/Input components
2. **Desktop UI Gap**: Desktop app lacks UI components entirely
3. **Auth Demo Mode**: Mock admin logic in `authStore.ts`
4. **Sync Fragmentation**: Sync logic only in web app, not shared
5. **No E2E Tests**: Zero Playwright tests
6. **No Content Pipeline**: Hardcoded JSON, no validation CI
7. **No Observability**: No Sentry/LogRocket
8. **Client-side XP**: Vulnerable to manipulation

---

## Implementation Roadmap

### Phase 1: Unified Design System (Week 1-2)
**Goal**: Single source of truth for all UI across web/desktop/mobile

#### 1.1 Complete `@techquest/ui` Package
- [ ] Add missing components: `Select`, `Dialog`, `Dropdown`, `Tooltip`, `Tabs`, `Avatar`, `Progress`, `Separator`, `ScrollArea`, `Sheet`, `Switch`, `Checkbox`, `RadioGroup`, `Slider`, `Textarea`, `Label`, `Form` primitives
- [ ] Add responsive utilities: `useMediaQuery`, `useBreakpoint`, `ContainerQuery`
- [ ] Add device capability hooks: `useTouch`, `useKeyboard`, `useReducedMotion`
- [ ] Export all components from single entry point

#### 1.2 Migrate Mobile App to `@techquest/ui`
- [ ] Remove `apps/mobile/src/components/ui/*` duplicates
- [ ] Update imports to use `@techquest/ui`
- [ ] Verify visual parity

#### 1.3 Migrate Desktop App to `@techquest/ui`
- [ ] Install `@techquest/ui` in desktop app
- [ ] Replace inline styles with UI components
- [ ] Add Tauri-specific adaptations (titlebar, window controls)

#### 1.4 Web App Cleanup
- [ ] Remove any duplicate components in `apps/web/src/components`
- [ ] Ensure all pages use `@techquest/ui` primitives

---

### Phase 2: Robust Data Sync & Offline-First (Week 2-3)
**Goal**: Production-ready offline-first with conflict resolution

#### 2.1 Complete Sync Engine in `@techquest/core/storage`
- [ ] Implement `SyncEngine` class with:
  - Online/offline detection
  - Background sync with exponential backoff
  - Conflict detection & resolution using domain resolvers
  - Incremental sync (only changed records)
  - Sync status broadcasting (React hooks)
- [ ] Add `sync-engine-part2.ts`, `sync-engine-part3.ts` exports

#### 2.2 Share Sync Logic Across Platforms
- [ ] Move `apps/web/src/lib/supabase-data-sync.ts` → `@techquest/shared/src/sync.ts`
- [ ] Create platform-agnostic `SyncService` interface
- [ ] Implement `WebSyncService`, `DesktopSyncService`, `MobileSyncService`
- [ ] Use `@techquest/core/storage` IndexedDB layer in all apps

#### 2.3 Enhance Conflict Resolution
- [ ] Add timestamp-based versioning to `NodeProgress` and `UserProgression` types
- [ ] Implement "last-write-wins" with field-level merge for wallet/XP
- [ ] Add manual conflict resolution UI for edge cases
- [ ] Add conflict audit log

#### 2.4 Offline UX
- [ ] Add offline indicator in TopBar (all apps)
- [ ] Show pending sync count
- [ ] Queue mutations optimistically
- [ ] Background sync on reconnect

---

### Phase 3: Production Security & Authentication (Week 3-4)
**Goal**: Enterprise-grade auth with multi-provider OAuth

#### 3.1 Supabase Auth Hardening
- [ ] Enable OAuth providers in Supabase dashboard (GitHub, Google, Discord)
- [ ] Configure PKCE flow for all platforms
- [ ] Set up secure HTTP-only cookies (via Supabase)
- [ ] Implement refresh token rotation

#### 3.2 Auth Store Overhaul
- [ ] Remove demo/mock admin logic from `authStore.ts`
- [ ] Implement `supabase.auth.onAuthStateChange` listener
- [ ] Add session persistence with secure storage
- [ ] Add MFA/TOTP support for admin accounts
- [ ] Implement proper logout (revoke all sessions)

#### 3.3 Authorization Guards
- [ ] Create `useAuthGuard` hook for protected routes
- [ ] Implement role-based access (user, admin, moderator)
- [ ] Add RLS policy verification tests
- [ ] Secure admin dashboard with MFA requirement

#### 3.4 Session Management
- [ ] Auto-refresh tokens before expiry
- [ ] Handle tab sync (storage events)
- [ ] Implement "remember me" with long-lived refresh tokens
- [ ] Add concurrent session limits

---

### Phase 4: Enterprise Content Pipeline (Week 4-5)
**Goal**: Content-as-a-Service with validation

#### 4.1 Admin Dashboard Content Management
- [ ] Build content editor (Markdown/MDX support)
- [ ] Add skill tree visual editor (drag-drop node positioning)
- [ ] Implement versioning for content packs
- [ ] Add preview mode before publishing

#### 4.2 Content Storage & Delivery
- [ ] Store lessons in Supabase Storage (markdown files)
- [ ] Store metadata in `subjects` + `skill_nodes` tables
- [ ] Implement CDN caching for content
- [ ] Add content versioning with rollback

#### 4.3 Validation Pipeline (CI/CD)
- [ ] Create `content:validate` script that checks:
  - All node IDs are unique per subject
  - Prerequisites reference existing nodes
  - No circular dependencies in skill tree
  - All content files exist and are valid markdown
  - XP rewards follow curve guidelines
  - Estimated minutes are reasonable
- [ ] Add `content:bundle` to package content for offline
- [ ] Integrate validation in GitHub Actions PR checks

#### 4.4 Content CLI Tool
- [ ] Create `@techquest/content-cli` package
- [ ] Commands: `validate`, `bundle`, `publish`, `pull`
- [ ] Support for local development workflow

---

### Phase 5: Automated Testing (Week 5-6)
**Goal**: Zero-error guarantee through comprehensive testing

#### 5.1 Unit Tests (Vitest)
- [ ] XP calculation: `calculateLevel`, `xpForLevel`, `xpToNextLevel`
- [ ] Wallet operations: add/spend tokens, currency conversion
- [ ] Progression logic: node completion, mastery levels, streak calculation
- [ ] Conflict resolution: all strategies, domain resolvers
- [ ] Validation schemas: Zod schemas for all types
- [ ] Target: >90% coverage on shared/core packages

#### 5.2 Integration Tests
- [ ] Supabase data operations (mock client)
- [ ] Offline DB operations (IndexedDB mock)
- [ ] Sync engine: conflict scenarios, offline/online transitions
- [ ] Auth flows: login, logout, OAuth, token refresh

#### 5.3 E2E Tests (Playwright)
**Critical User Journeys:**
1. **Registration → First Lesson**: Sign up → Email verify → Start "Hello World" lesson
2. **Lesson Completion**: Read content → Complete challenge → Pass quiz → Earn XP
3. **Progress Sync**: Complete lesson offline → Reconnect → Verify server sync
4. **Multi-device**: Login on desktop → Continue on mobile → Progress merged
5. **Streak System**: Daily login → Streak increment → Reward claim
6. **Admin Flow**: Admin login → Create subject → Add nodes → Publish

#### 5.4 Visual Regression Tests
- [ ] Storybook for `@techquest/ui` components
- [ ] Chromatic or Playwright visual comparison
- [ ] Test all breakpoints (mobile, tablet, desktop)

#### 5.5 CI/CD Integration
- [ ] GitHub Actions: lint → typecheck → unit → integration → e2e
- [ ] Run E2E on PR against preview deployment
- [ ] Block merge on test failures

---

### Phase 6: Analytics & Performance Monitoring (Week 6-7)
**Goal**: Observability and server-authoritative progress

#### 6.1 Error Tracking (Sentry)
- [ ] Install `@sentry/react` + `@sentry/tauri` + `@sentry/capacitor`
- [ ] Configure source maps upload in CI
- [ ] Add user context (anonymized), release tracking
- [ ] Set up alerts for error spikes

#### 6.2 Performance Monitoring
- [ ] Web Vitals collection (LCP, FID, CLS, TTFB)
- [ ] Custom metrics: lesson load time, sync duration, DB query time
- [ ] Add performance marks in critical paths

#### 6.3 Server-Authoritative Progress (Edge Functions)
- [ ] Create Supabase Edge Function: `award-xp`
  - Validates node completion server-side
  - Calculates XP based on difficulty/score
  - Updates `user_progressions` atomically
  - Prevents client-side manipulation
- [ ] Create Edge Function: `update-streak`
  - Verifies last login date
  - Calculates streak server-side
  - Awards daily login rewards
- [ ] Migrate client XP/level calculation to server verification

#### 6.4 Analytics Events
- [ ] Define event schema (lesson_start, lesson_complete, quiz_attempt, etc.)
- [ ] Implement `useAnalytics` hook with offline queue
- [ ] Send to Supabase `analytics_events` table
- [ ] Build admin analytics dashboard

---

## Technical Specifications

### File Structure Changes
```
packages/
├── ui/                          # Enhanced with all primitives
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # Button, Card, Badge, Input, Select, Dialog, etc.
│   │   │   ├── forms/           # Form, Field, Label, Checkbox, Radio, Switch, Slider
│   │   │   ├── navigation/      # Tabs, Breadcrumb, Pagination, Sidebar
│   │   │   ├── feedback/        # Toast, Alert, Progress, Skeleton, Spinner
│   │   │   ├── data/            # Table, List, Avatar, Badge, Tag
│   │   │   └── overlay/         # Dialog, Sheet, Popover, Tooltip, Dropdown
│   │   ├── hooks/               # useMediaQuery, useBreakpoint, useTouch, etc.
│   │   └── index.ts
```

### Shared & Core Structure
```
├── shared/                      # Enhanced sync, validation, constants
│   ├── src/
│   │   ├── sync.ts              # Platform-agnostic sync service
│   │   ├── validation.ts        # Enhanced Zod schemas
│   │   ├── analytics.ts         # Event definitions & hook
│   │   └── index.ts
│
├── core/
│   └── storage/                 # Complete sync engine
│       ├── src/
│       │   ├── sync-engine.ts   # Main sync orchestrator
│       │   ├── sync-engine-part2.ts
│       │   └── sync-engine-part3.ts
│
tools/
├── content-cli/                 # Content management CLI
│
apps/
├── web/                         # Uses @techquest/ui exclusively
├── desktop/                     # Uses @techquest/ui + Tauri adapters
└── mobile/                      # Uses @techquest/ui (no duplicates)
```

### Key Type Changes
```typescript
// @techquest/shared/src/types.ts - Add versioning
interface NodeProgress {
  // ... existing fields
  version: number;           // Incremented on each change
  lastSyncedAt: string | null;
  deviceId: string;          // Origin device
}

interface UserProgression {
  // ... existing fields
  version: number;
  lastSyncedAt: string | null;
  deviceId: string;
}
```

### Sync Engine API
```typescript
interface SyncEngine {
  // Lifecycle
  start(): Promise<void>;
  stop(): Promise<void>;
  
  // Sync operations
  syncAll(): Promise<SyncResult>;
  syncTable(table: string): Promise<SyncResult>;
  
  // Status
  getStatus(): SyncStatus;
  onStatusChange(callback: (status: SyncStatus) => void): () => void;
  
  // Conflict resolution
  getConflicts(): ConflictRecord[];
  resolveConflict(id: string, resolution: 'local' | 'remote' | 'merged'): Promise<void>;
}
```


---

## Dependencies to Add

### Root `package.json`
```json
{
  "devDependencies": {
    "@playwright/test": "^1.40.0",
    "@sentry/react": "^8.0.0",
    "@sentry/tauri": "^2.0.0",
    "@sentry/capacitor": "^2.0.0",
    "@chromatic-com/storybook": "^1.0.0",
    "storybook": "^8.0.0",
    "@storybook/react-vite": "^8.0.0"
  }
}
```

### `@techquest/ui` dependencies
```json
{
  "dependencies": {
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-dialog": "^1.0.0",
    "@radix-ui/react-dropdown-menu": "^2.0.0",
    "@radix-ui/react-tooltip": "^1.0.0",
    "@radix-ui/react-tabs": "^1.0.0",
    "@radix-ui/react-avatar": "^1.0.0",
    "@radix-ui/react-progress": "^1.0.0",
    "@radix-ui/react-switch": "^1.0.0",
    "@radix-ui/react-checkbox": "^1.0.0",
    "@radix-ui/react-radio-group": "^1.1.0",
    "@radix-ui/react-slider": "^1.1.0",
    "@radix-ui/react-label": "^2.0.0",
    "@radix-ui/react-scroll-area": "^1.0.0",
    "@radix-ui/react-separator": "^1.0.0",
    "@radix-ui/react-sheet": "^1.0.0",
    "react-hook-form": "^7.50.0",
    "@hookform/resolvers": "^3.3.0"
  }
}
```

---

## Success Criteria

### Phase 1 Complete When:
- [ ] All 3 apps use `@techquest/ui` exclusively
- [ ] Zero duplicate UI components
- [ ] Responsive engine detects device capabilities
- [ ] Storybook publishes all components

### Phase 2 Complete When:
- [ ] Offline mode works: complete lesson → disconnect → reconnect → progress synced
- [ ] Conflict resolution handles: desktop + mobile concurrent edits
- [ ] Sync status visible in UI
- [ ] Zero data loss in chaos testing

### Phase 3 Complete When:
- [ ] OAuth login works for GitHub, Google, Discord
- [ ] No demo/mock auth code remains
- [ ] MFA required for admin dashboard
- [ ] Sessions persist across browser restarts

### Phase 4 Complete When:
- [ ] Admin can create/edit content via dashboard
- [ ] CI fails on broken content references
- [ ] Content loads from Supabase, not local JSON
- [ ] Content versioning with rollback works

### Phase 5 Complete When:
- [ ] Unit coverage >90% on shared/core
- [ ] 6 critical E2E journeys pass in CI
- [ ] Visual regression tests pass
- [ ] Zero flaky tests

### Phase 6 Complete When:
- [ ] Sentry captures errors with context
- [ ] Edge Functions award XP (client cannot manipulate)
- [ ] Analytics events stored in Supabase
- [ ] Performance budgets enforced in CI

---

## Risk Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Sync conflicts cause data loss | High | Comprehensive conflict tests, audit log, manual resolution UI |
| OAuth provider setup fails | Medium | Document exact Supabase config, test each provider in staging |
| Content migration breaks existing users | High | Run migration in maintenance window, backup DB first |
| E2E tests flaky | Medium | Use data-testid, retry logic, isolate test data |
| Performance regression | Medium | Web Vitals budgets in CI, Lighthouse CI |

---

## Timeline Summary

| Week | Focus | Deliverable |
|------|-------|-------------|
| 1-2 | Design System | Unified UI across all platforms |
| 2-3 | Offline Sync | Production-ready offline-first |
| 3-4 | Auth & Security | Multi-provider OAuth, no mocks |
| 4-5 | Content Pipeline | Admin CMS + validation CI |
| 5-6 | Testing | Unit + Integration + E2E coverage |
| 6-7 | Observability | Sentry + Edge Functions + Analytics |

**Total: 7 weeks to production-ready**

---

## Next Steps

1. **Immediate**: Start Phase 1.1 - Complete `@techquest/ui` component library
2. **Parallel**: Set up Supabase OAuth providers in dashboard
3. **Parallel**: Create GitHub Actions workflow skeleton
4. **Week 2**: Begin Phase 2 Sync Engine implementation
5. **Ongoing**: Write tests alongside each feature (TDD)

---

*This plan is a living document. Update as implementation progresses.*

