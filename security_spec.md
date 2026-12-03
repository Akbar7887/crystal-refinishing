# Security Specification — Crystal Refinishing Firestore

## 1. Data Invariants
1. **Default-Deny Catch-All**: All paths not explicitly matched (`/{document=**}`) deny all reads and writes.
2. **PII Protection on `/leads/{leadId}`**: Customer PII (`name`, `phone`, `email`, `propertyAddress`, `details`, `notes`) can NEVER be read (`get` or `list`), updated, or deleted by unauthenticated users or non-admin authenticated users.
3. **Validated Public Lead Creation**: Unauthenticated visitors submitting the Free Estimate or Property Management form may ONLY `create` a `/leads/{leadId}` document when:
   - `leadId` matches `^[a-zA-Z0-9_\\-]+$` and `id == leadId`
   - All required fields are present and `keys().hasOnly(...)` rejects unknown shadow fields
   - `status == 'New'` and `source == 'web-form'`
   - `createdAt == request.time` (server timestamp enforced)
   - `photoDataUrl` (if present) starts with `data:image/` and is `<= 250000` bytes
4. **Admin Authorization & Verification**: Only users with `request.auth != null`, `request.auth.token.email_verified == true`, and either the bootstrapped owner email (`akbarsoftdev@gmail.com`) or an active `/admins/{uid}` document can read, migrate, update, or delete leads.
5. **Immutable Audit Fields**: `id`, `type`, `createdAt` cannot be changed after creation; updates must set `updatedAt == request.time`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated `get` on `/leads/lead-1` -> DENIED
2. Unauthenticated `list` on `/leads` -> DENIED
3. Non-admin authenticated user (`other@gmail.com`) `list` or `get` on `/leads` -> DENIED
4. Spoofed admin email (`akbarsoftdev@gmail.com` with `email_verified: false`) reading `/leads` -> DENIED
5. Public lead `create` with forged `status: "Completed"` -> DENIED
6. Public lead `create` with shadow field `isAdmin: true` -> DENIED
7. Public lead `create` with forged client `createdAt` instead of `request.time` -> DENIED
8. Public lead `create` with oversized `name` (> 120 chars) or `photoDataUrl` (> 250KB) -> DENIED
9. Public lead `create` with invalid `leadId` (`../../admins/hacker`) -> DENIED
10. Public or non-admin `update` on `/leads/{leadId}` -> DENIED
11. Non-admin authenticated user creating `/admins/{uid}` to escalate privileges -> DENIED
12. Admin `update` mutating immutable `createdAt` or `type` -> DENIED
