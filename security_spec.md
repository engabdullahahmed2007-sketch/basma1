# Security Specification — Basma Magazine Firestore

## 1. Data Invariants
1. **Public Read, Admin-Only Write**: Public magazine articles in `/publications/{publicationId}` are readable by all visitors without authentication, while creation, modification, and deletion require a verified administrator (`request.auth.token.email_verified == true` and verified against `eng.abdullahahmed2007@gmail.com` or `/admins/{uid}`).
2. **Strict Schema & No Shadow Fields**: Every document in `/publications/{publicationId}` must strictly match `keys().hasAll(...)` and `keys().hasOnly(...)` with zero extra fields.
3. **Axis Allowlist**: `axisId` must belong to the six valid Basma Magazine axes (`thought-identity`, `society-life`, `literature-art`, `science-tech`, `platforms-experiences`, `photography`).
4. **Bounded Payloads**: Every string field has strict `.size()` bounds; `paragraphs` is bounded to `1..400` entries; `coverImage` is empty or a validated base64 `data:image/(jpeg|jpg|png|webp)` URI `<= 220000` chars (blocking XSS/URL schemes).
5. **Temporal & Identity Integrity**: `createdAt == request.time` and `authorUid == request.auth.uid` on create; `createdAt` and `authorUid` are immutable on update and `updatedAt == request.time`.
6. **Path Hardening**: All document IDs (`publicationId`, `adminId`, `settingId`) must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars.
7. **Editorial Weekly Title Singleton**: Only `/settings/editorial` may exist (`list` and `delete` denied), readable publicly (`get`), writable exclusively by verified admins with bounded `weeklyTitle` (`1..140` chars), `authorUid == request.auth.uid`, and `updatedAt == request.time`.
8. **Default Deny**: Unmatched collections fall back to global `allow read, write: if false;`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Create**: Creating a publication when `request.auth == null` -> `PERMISSION_DENIED`.
2. **Non-Admin Authenticated Create**: Creating a publication with a random signed-in Google account (`other@gmail.com`) -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Token claiming admin email with `email_verified: false` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Admin create payload containing extra field `isFeatured: true` -> `PERMISSION_DENIED`.
5. **Identity Spoofing (`authorUid`)**: Setting `authorUid` to another UID different from `request.auth.uid` -> `PERMISSION_DENIED`.
6. **Invalid Axis Injection**: Setting `axisId: "politics-promo"` -> `PERMISSION_DENIED`.
7. **Javascript/HTML URI in `coverImage`**: Setting `coverImage: "javascript:alert(1)"` -> `PERMISSION_DENIED`.
8. **Oversized Title / DoW Exhaustion**: `title` with 5,000 characters -> `PERMISSION_DENIED`.
9. **Empty / Malformed `paragraphs`**: Setting `paragraphs: []` or `paragraphs: [123]` -> `PERMISSION_DENIED`.
10. **Forged `createdAt` Timestamp**: Client passing historical `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
11. **Mutating Immutable `authorUid` on Update**: Attempting to change `authorUid` or `createdAt` during an update -> `PERMISSION_DENIED`.
12. **Document ID Poisoning**: Creating `/publications/../../etc/passwd` or 500-char ID -> `PERMISSION_DENIED`.
