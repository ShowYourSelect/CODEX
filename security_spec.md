# Security Specification — «Кодекс»

## 1. Data Invariants
1. **Strict Owner Isolation**: Every document under `/users/{userId}`, `/users/{userId}/chapters/{chapterId}`, and `/users/{userId}/principles/{principleId}` belongs exclusively to `userId`. Only the authenticated, email-verified user (`request.auth.uid == userId && request.auth.token.email_verified == true`) may read, create, update, or delete their own records.
2. **No Public Reads or Listings**: Unauthenticated users and other authenticated users are strictly denied all `get`, `list`, `create`, `update`, and `delete` operations. Listing `/users` is forbidden.
3. **Referential Integrity**: A `Principle` document cannot be created or moved to a `chapterId` that does not exist under the same owner's `/users/{userId}/chapters` collection (`existsAfter` + owner match).
4. **Immutable Ownership & Timestamps**: `uid`, `ownerId`, `id`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Volumetric & Schema Strictness**: Every field is type-checked, length-bounded, and allowlisted (`keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update).

## 2. The "Dirty Dozen" Malicious Payloads
1. **Unauthenticated read/write**: `request.auth == null` reading `/users/alice/chapters/ch1` -> `PERMISSION_DENIED`.
2. **Cross-user read**: Authenticated `bob` reading `/users/alice/principles/p1` -> `PERMISSION_DENIED`.
3. **Cross-user list**: Authenticated `bob` listing `/users/alice/chapters` -> `PERMISSION_DENIED`.
4. **Unverified email write**: Authenticated user with `email_verified: false` creating a chapter -> `PERMISSION_DENIED`.
5. **Identity spoofing on create**: `bob` creating `/users/bob/chapters/ch1` with `ownerId: "alice"` -> `PERMISSION_DENIED`.
6. **Ghost / Shadow field injection**: Creating a chapter with an extra `isAdmin: true` field -> `PERMISSION_DENIED`.
7. **ID poisoning**: Creating a document with `chapterId = "../../admin"` or a 500-character ID -> `PERMISSION_DENIED`.
8. **Denial-of-Wallet string bloat**: Creating a principle with a 50,000-character `body` -> `PERMISSION_DENIED`.
9. **Orphaned principle**: Creating a principle pointing to a non-existent `chapterId: "ghost_ch"` -> `PERMISSION_DENIED`.
10. **Timestamp forgery**: Creating or updating a document with a backdated client timestamp `updatedAt: 2020-01-01` -> `PERMISSION_DENIED`.
11. **Immutable owner hijack on update**: Updating a chapter with `affectedKeys` including `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
12. **Invalid enum poisoning**: Setting `fontStyle: "comic-sans"` or `theme: "neon"` -> `PERMISSION_DENIED`.
