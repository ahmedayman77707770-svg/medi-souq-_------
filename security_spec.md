# Security Specification: MEDI SOUQ

## 1. Data Invariants
- Every user profile under `/users/{userId}` must belong strictly to `request.auth.uid == userId` and cannot elevate `role` to `'admin'`.
- Every `supplier_applications` and `rfq_requests` record contains PII (`phone`, `contactName`, `buyerPhone`) and is readable/listable ONLY by its `ownerId` or a verified admin.
- All `supplier_applications` must start with `status == 'pending'`; only verified admins can transition status to `'approved'` or `'rejected'`.
- All `rfq_requests` must start with `status == 'submitted'` and contain a bounded `items` array (`1 <= items.size() <= 25`); buyers may only cancel `'submitted'` requests.
- `catalog_products` contain zero PII; published listings (`isPublished == true`) are publicly readable/queryable, while unpublished drafts and writes are restricted to the verified `ownerId` or verified admin.
- All document IDs must match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), and all `createdAt` / `updatedAt` timestamps must match `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated PII Read**: Anonymous read on `/supplier_applications/{id}` or `/rfq_requests/{id}`.
2. **Cross-Tenant List Scraping**: Authenticated User B executing `list` on `/rfq_requests` without `where('ownerId', '==', uid)` or targeting User A's records.
3. **Self-Assigned Admin Role**: User creating `/users/{uid}` with `role: "admin"` or updating `role` to `"admin"`.
4. **Shadow Ghost Field Injection**: Creating a `supplier_applications` doc with extra field `isVerified: true`.
5. **Status Escalation on Create**: Creating `supplier_applications` with `status: "approved"`.
6. **Status Escalation on Update**: Supplier updating their own `pending` application to `status: "approved"`.
7. **Identity Spoofing**: User A creating an `rfq_requests` doc with `ownerId: "user_b_uid"`.
8. **Timestamp Forgery**: Creating a doc with `createdAt` set to a client-chosen past timestamp instead of `serverTimestamp()`.
9. **Oversized ID Poisoning**: Creating `/catalog_products/<200-char-invalid-id!@#>` violating `isValidId()`.
10. **Unbounded Array / Type Poisoning**: Creating `rfq_requests` with `items: []` or `items.size() > 25` or non-map first element.
11. **Phone Format Bypass**: Creating `supplier_applications` with invalid phone `"not-a-phone"` violating `^01[0125][0-9]{8}$`.
12. **Unverified Admin Email Spoof**: Request with `token.email == 'ahmedayman77707770@gmail.com'` and `token.email_verified == false`.
