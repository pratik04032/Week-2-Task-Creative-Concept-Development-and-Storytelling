/**
 * Security Rules Specification Verification Suite (Dirty Dozen Adversarial Payloads)
 * Documents the 12 negative assertions enforced by firestore.rules.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  actorUid: string | null;
  emailVerified: boolean;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const DIRTY_DOZEN_SECURITY_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read',
    operation: 'get',
    path: '/users/alice/briefs/brief_1',
    actorUid: null,
    emailVerified: false,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId) requires request.auth != null',
  },
  {
    id: 2,
    name: 'Cross-Tenant PII Read',
    operation: 'get',
    path: '/users/alice',
    actorUid: 'bob',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId) requires request.auth.uid == userId',
  },
  {
    id: 3,
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/users/unverified_user',
    actorUid: 'unverified_user',
    emailVerified: false,
    payload: { uid: 'unverified_user', email: 'u@example.com', displayName: 'U' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isVerifiedUser() requires request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'Identity Spoofing on Create',
    operation: 'create',
    path: '/users/bob/briefs/b1',
    actorUid: 'bob',
    emailVerified: true,
    payload: { ownerId: 'alice' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidSavedBrief checks data.ownerId == userId && data.ownerId == request.auth.uid',
  },
  {
    id: 5,
    name: 'Shadow Field Injection',
    operation: 'create',
    path: '/users/alice',
    actorUid: 'alice',
    emailVerified: true,
    payload: { uid: 'alice', email: 'a@example.com', displayName: 'Alice', isAdmin: true },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidUserProfile enforces data.keys().hasOnly(...)',
  },
  {
    id: 6,
    name: 'ID Poisoning',
    operation: 'create',
    path: '/users/alice/briefs/bad id with spaces!',
    actorUid: 'alice',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId(briefId) enforces ^[a-zA-Z0-9_\\-]+$ and size <= 128',
  },
  {
    id: 7,
    name: 'Timestamp Forgery',
    operation: 'create',
    path: '/users/alice/briefs/b1',
    actorUid: 'alice',
    emailVerified: true,
    payload: { createdAt: '1999-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time',
  },
  {
    id: 8,
    name: 'Immutable Field Tampering',
    operation: 'update',
    path: '/users/alice/briefs/b1',
    actorUid: 'alice',
    emailVerified: true,
    payload: { ownerId: 'bob', createdAt: '2026-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'affectedKeys().hasOnly(...) excludes ownerId and createdAt',
  },
  {
    id: 9,
    name: 'Oversized String Resource Exhaustion',
    operation: 'create',
    path: '/users/alice/briefs/b2',
    actorUid: 'alice',
    emailVerified: true,
    payload: { brandName: 'A'.repeat(500) },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidSavedBrief enforces data.brandName.size() <= 120',
  },
  {
    id: 10,
    name: 'Unbounded Array Attack',
    operation: 'create',
    path: '/users/alice/briefs/b3',
    actorUid: 'alice',
    emailVerified: true,
    payload: { mediaChannels: Array(50).fill('Film') },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isBoundedStringList(data.mediaChannels, 20)',
  },
  {
    id: 11,
    name: 'Orphaned Subcollection Write',
    operation: 'create',
    path: '/users/charlie/briefs/b1',
    actorUid: 'charlie',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'parentUserExists(userId) enforces parent /users/{userId} Master Gate',
  },
  {
    id: 12,
    name: 'Terminal State Mutation',
    operation: 'update',
    path: '/users/alice/researchReports/r1',
    actorUid: 'alice',
    emailVerified: true,
    payload: { status: 'completed', reportText: 'tampered' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'researchReports allow update: if false (immutable terminal records)',
  },
];
