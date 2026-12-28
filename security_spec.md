# Security Specification — Maple Hsieh Portfolio CMS

## 1. Data Invariants
1. **Public Read Scope**: Visitors may read `site/profile`, `projects`, `publications`, `capabilities`, and `experience`. No visitor may create, update, or delete portfolio content.
2. **Owner-Only Mutations**: Only the verified portfolio administrator (`isAdmin()`) may write to `site/profile`, `projects`, `publications`, `capabilities`, and `experience`. Verification requires `request.auth.token.email_verified == true` when checking the bootstrapped owner email (`112501021@g.nccu.edu.tw`) or presence of a trusted `/admins/{uid}` document.
3. **PII Isolation (`inquiries`)**: Visitor contact inquiries contain personal email addresses and messages. `inquiries` allows validated `create` operations with `status == 'new'` and `createdAt == request.time`, while `get`, `list`, `update`, and `delete` are restricted strictly to `isAdmin()`.
4. **Immutable Ownership & Timestamps**: On portfolio items, `ownerId` must match `request.auth.uid` on `create` and cannot be modified on `update`. `createdAt` must equal `request.time` on `create` and remain immutable on `update`. `updatedAt` must equal `request.time` on every write.
5. **Strict Key Allowlists & Size Bounds**: Every write enforces `keys().hasAll(...)` / `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, bounded string lengths, bounded array lengths (`stack.size() <= 12`, `proofMetrics.size() <= 6`, `socials.size() <= 8`), and document ID regex `^[a-zA-Z0-9_\-]+$`.
6. **Zero Client Role Assignment**: `/admins/{uid}` forbids all client writes.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated project create**: `POST /projects/hacked` with `auth = null` -> `PERMISSION_DENIED`.
2. **Spoofed unverified admin email**: `POST /projects/spoof` with `email = '112501021@g.nccu.edu.tw'`, `email_verified = false` -> `PERMISSION_DENIED`.
3. **Non-admin authenticated update**: `PATCH /projects/basalt-drift` by `other@example.com` -> `PERMISSION_DENIED`.
4. **Shadow field injection on project create**: Valid admin payload plus `{ "isFeaturedAdmin": true }` -> `PERMISSION_DENIED`.
5. **Identity spoofing (`ownerId` mismatch)**: Admin creates project with `{ "ownerId": "someone-else" }` -> `PERMISSION_DENIED`.
6. **Immutable `createdAt` overwrite**: Admin updates project changing `createdAt` -> `PERMISSION_DENIED`.
7. **Forged client timestamp**: Admin creates project with `{ "updatedAt": "2020-01-01T00:00:00Z" }` instead of server timestamp -> `PERMISSION_DENIED`.
8. **ID poisoning**: Admin creates `/projects/bad$id%20name!` or 200-char ID -> `PERMISSION_DENIED`.
9. **Oversized string / Denial of Wallet**: Admin creates project with 100KB `overview` field -> `PERMISSION_DENIED`.
10. **Invalid category enum**: Admin updates project `category` to `"InvalidType"` -> `PERMISSION_DENIED`.
11. **PII inquiry leak**: Non-admin authenticated user calls `GET /inquiries` or `LIST /inquiries` -> `PERMISSION_DENIED`.
12. **Self-promotion to admin**: Authenticated user calls `SET /admins/{ownUid}` -> `PERMISSION_DENIED`.
