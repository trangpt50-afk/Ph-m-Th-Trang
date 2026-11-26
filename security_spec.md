# StudyArena Firestore Security Specification

## 1. Data Invariants
- Every document in `/users/{userId}` belongs strictly to the authenticated user whose `request.auth.uid == userId`.
- The user's `email_verified` claim must be `true`, and `email` must belong to `@gmail.com`, `@fpt.edu.vn`, or `@fe.edu.vn`.
- `uid` and `createdAt` are immutable once written; `createdAt` and `updatedAt` must match `request.time`.
- No unauthenticated reads or cross-user PII reads (`get` or `list`) are allowed.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated `get` on `/users/u1` -> `PERMISSION_DENIED`.
2. Unauthenticated `list` on `/users` -> `PERMISSION_DENIED`.
3. Cross-user `get` on `/users/u2` while signed in as `u1` -> `PERMISSION_DENIED`.
4. `create` on `/users/u1` with spoofed `uid: "u2"` -> `PERMISSION_DENIED`.
5. `create` on `/users/u1` with `email_verified: false` -> `PERMISSION_DENIED`.
6. `create` on `/users/u1` with disallowed domain `user@evil.com` -> `PERMISSION_DENIED`.
7. `create` on `/users/u1` with shadow privilege field `isAdmin: true` -> `PERMISSION_DENIED`.
8. `create` on `/users/u1` with client-forged `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
9. `create` on `/users/invalid!id` violating `isValidId` -> `PERMISSION_DENIED`.
10. `update` on `/users/u1` mutating immutable `uid` or `createdAt` -> `PERMISSION_DENIED`.
11. `update` on `/users/u1` injecting oversized `displayName` (> 120 chars) -> `PERMISSION_DENIED`.
12. `update` on `/users/u1` with ghost field `role: "admin"` -> `PERMISSION_DENIED`.
