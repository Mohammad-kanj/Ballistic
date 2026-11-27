# Ballistic Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: `/users/{userId}` contains private profile data (`email`, `age`, `heightCm`, `weightKg`). Only the authenticated user with `request.auth.uid == userId` may `get`, and only email-verified owners may `create`, `update`, or `delete`. Blanket `list` on `/users` is strictly denied.
2. **Master Gate on Subcollections**: `/users/{userId}/weightLogs/{entryId}`, `/users/{userId}/workoutLogs/{workoutId}`, `/users/{userId}/stretchLogs/{dateId}`, and `/users/{userId}/settings/{settingId}` all require the parent `/users/{userId}` document to exist on create (`exists(...)`), `incoming().ownerId == request.auth.uid`, and `request.auth.uid == userId`.
3. **Immutable Identity & Timestamps**: `uid`, `ownerId`, and `createdAt` are immutable after creation; `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`. Historical `weightLogs`, `workoutLogs`, and `stretchLogs` are immutable once created (`allow update: if false`).
4. **Volumetric, List & Type Bounds**: Every string field has `.size()` caps, every list has `.size() <= MAX` and element type checks, biometrics and workout metrics have strict numeric ranges, and all document IDs match `^[a-zA-Z0-9_\-]+$` (max 128 chars).
5. **Secure List Queries**: Every `allow list` rule enforces `isOwner(userId) && resource.data.ownerId == request.auth.uid` with zero `get()`/`exists()` lookups inside `allow list`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Profile Read**: `GET /users/userA` with `auth == null`.
2. **Cross-User PII Read**: `GET /users/userA` authenticated as `userB`.
3. **Users Collection Enumeration**: `LIST /users` authenticated as `userA`.
4. **Unverified Email Write**: `CREATE /users/userA` with `auth.token.email_verified == false`.
5. **Identity Spoofing on Workout Log**: `CREATE /users/userA/workoutLogs/wk-1` with `ownerId: "userB"`.
6. **Shadow Field Injection on Profile**: `CREATE /users/userA` with extra field `isAdmin: true`.
7. **Shadow Field Injection on Routine Settings**: `UPDATE /users/userA/settings/routine` adding `role: "admin"`.
8. **Immutable Field Tampering**: `UPDATE /users/userA` modifying `createdAt` or `uid`.
9. **Client Timestamp Forgery**: `CREATE /users/userA/workoutLogs/wk-1` with `createdAt` != `request.time`.
10. **List Overflow / Resource Poisoning**: `CREATE /users/userA/workoutLogs/wk-1` with `exercises.size() == 30` (> 25) or `splitName` > 64 chars.
11. **ID Poisoning on Subcollection**: `CREATE /users/userA/settings/bad-id` (only `settingId == 'routine'` is allowed) or `weightLogs/../../bad!id`.
12. **Orphaned Subcollection Write**: `CREATE /users/userA/workoutLogs/wk-1` when `/users/userA` does not exist.
