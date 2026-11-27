# Ballistic Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: `/users/{userId}` contains private profile data (`email`, `age`, `heightCm`, `weightKg`). Only the authenticated, email-verified user whose `request.auth.uid == userId` may `get`, `create`, `update`, or `delete` their own profile. Blanket `list` on `/users` is strictly denied.
2. **Master Gate on Weight Logs**: `/users/{userId}/weightLogs/{entryId}` is strictly owned by `userId`. Creating a weight log requires the parent `/users/{userId}` document to exist (`exists(...)`), `incoming().ownerId == request.auth.uid`, and `request.auth.uid == userId`.
3. **Immutable Identity & Timestamps**: `uid` and `createdAt` on `UserProfile` are immutable after creation; `createdAt` on create and `updatedAt` on create/update must equal `request.time`. `WeightLog` entries are immutable once created (create/delete only, no update).
4. **Volumetric & Type Bounds**: All string fields have explicit `.size()` caps; numeric biometrics (`age` 10..110, `heightCm` 100..250, `weightKg` 25..300, `bmi` 8..80) are bounded; all document IDs match `^[a-zA-Z0-9_\-]+$` with max length 128.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Profile Read**: `GET /users/userA` with `auth == null`.
2. **Cross-User PII Read**: `GET /users/userA` authenticated as `userB`.
3. **Users Collection Enumeration**: `LIST /users` authenticated as `userA`.
4. **Unverified Email Write**: `CREATE /users/userA` with `auth.token.email_verified == false`.
5. **Identity Spoofing on Create**: `CREATE /users/userA` with `{ uid: "userB", ... }`.
6. **Shadow Field Injection on Create**: `CREATE /users/userA` with extra field `isAdmin: true`.
7. **Shadow Field Injection on Update**: `UPDATE /users/userA` adding `role: "admin"`.
8. **Immutable Field Tampering**: `UPDATE /users/userA` modifying `createdAt` or `uid`.
9. **Client Timestamp Forgery**: `CREATE /users/userA` with `createdAt` != `request.time`.
10. **Out-of-Bounds Biometrics / Resource Poisoning**: `UPDATE /users/userA` with `age: 999` or `displayName` > 120 chars.
11. **ID Poisoning on Weight Log**: `CREATE /users/userA/weightLogs/../../bad!id` or ID > 128 chars.
12. **Orphaned or Cross-Owner Weight Log**: `CREATE /users/userA/weightLogs/w1` with `ownerId: "userB"` or when `/users/userA` does not exist.
