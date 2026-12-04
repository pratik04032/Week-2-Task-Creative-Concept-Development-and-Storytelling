# Firestore Security Specification (Folio & Spine)

## 1. Data Invariants & Master Source of Truth
- **Master Source of Truth**: `/users/{userId}` represents an authenticated, email-verified user account whose document ID strictly equals `request.auth.uid`.
- **PII Isolation**: `/users/{userId}` holds `email` and `displayName` and is strictly restricted to `isOwner(userId)` — no blanket `isSignedIn()` reads are permitted.
- **Master Gate for Subcollections**: Every document in `/users/{userId}/briefs/{briefId}`, `/users/{userId}/researchReports/{reportId}`, and `/users/{userId}/documentAnalyses/{analysisId}` requires the parent `/users/{userId}` document to exist (`exists(/databases/$(database)/documents/users/$(userId))`) and `ownerId == userId == request.auth.uid`.
- **Immutability & Temporal Integrity**: `uid`, `ownerId`, and `createdAt` are immutable after creation; `createdAt == request.time` on create and `updatedAt == request.time` on create and update.
- **Strict Payload Bounds**: Every string field enforces `.size() <= MAX` matching `firebase-blueprint.json`, every array enforces `.size() <= MAX` and checks element type when non-empty, and `keys().hasAll(...)` + `keys().hasOnly(...)` / `affectedKeys().hasOnly(...)` block shadow fields.
- **Terminal State Locking**: `researchReports` with `status == 'completed'` or `status == 'failed'` are immutable records (no client mutation after terminal completion; users may only create or delete their own reports).

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Read**: Anonymous `get` on `/users/alice/briefs/brief_1`.
2. **Cross-Tenant PII Read**: Authenticated `bob` attempting `get` on `/users/alice`.
3. **Unverified Email Write**: Authenticated user with `email_verified: false` creating `/users/unverified`.
4. **Identity Spoofing on Create**: `bob` creating `/users/bob/briefs/b1` with `ownerId: "alice"`.
5. **Shadow Field Injection (Ghost Field)**: `alice` creating `/users/alice` with extra field `isAdmin: true`.
6. **ID Poisoning**: `alice` writing to `/users/alice/briefs/bad id with spaces!` or a 200-char ID.
7. **Timestamp Forgery**: `alice` creating `/users/alice/briefs/b1` with client-forged `createdAt` instead of `request.time`.
8. **Immutable Field Tampering**: `alice` updating `/users/alice/briefs/b1` to mutate `createdAt` or `ownerId`.
9. **Resource Exhaustion (Oversized String)**: `alice` writing a 10,000-character `brandName` (limit 120).
10. **Unbounded Array Attack**: `alice` writing 50 items into `mediaChannels` (limit 20).
11. **Orphaned Subcollection Write**: Authenticated user writing `/users/charlie/briefs/b1` before `/users/charlie` parent exists.
12. **Terminal State Mutation**: `alice` attempting to `update` a finalized `/users/alice/researchReports/r1` record.
