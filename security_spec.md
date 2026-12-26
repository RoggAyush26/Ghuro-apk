# GHURO Firestore Security Specification

## 1. Data Invariants

1. **No Auto-Confirmation or Auto-Payment**: Every booking created by a customer MUST start with `status == "Pending"`, `paymentStatus == "Payment Pending"` (or `"Not Applicable"` for custom quote), `paymentReference == ""`, and `internalNotes == ""`.
2. **Ownership Integrity**: Every private record (`users`, `bookings`, `enquiries`, `newsletter`, `reviews`) MUST bind `userId` (or `uid`) strictly to `request.auth.uid` on create and remain immutable on update.
3. **Verified Identity**: All write operations require `request.auth != null && request.auth.token.email_verified == true`.
4. **Admin Isolation**: Admin access is granted strictly via the bootstrapped verified email (`ayush.s.0226@inspiria.edu.in` with `email_verified == true`) OR existence in `/admins/{request.auth.uid}`. Customers cannot modify packages, destinations, pricing, or other customers' records.
5. **PII Isolation**: `/users/{userId}`, `/bookings/{bookingId}`, `/enquiries/{enquiryId}`, and `/newsletter/{subId}` restrict `get` and `list` strictly to document owners or admins.
6. **Temporal Integrity**: `createdAt` must equal `request.time` on creation and stay immutable; `updatedAt` must equal `request.time` on update.
7. **Terminal State Locking**: Bookings with `status` in `["Completed", "Cancelled"]` cannot be updated by customers (only admins may intervene).
8. **Verified Reviews**: Creating a review requires an existing booking owned by `request.auth.uid` whose `status == "Completed"`.
9. **Path Variable Hardening & Strict Bounds**: All IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), all strings enforce `.size()` limits, and all lists enforce `.size() <= MAX` plus first-element type validation.

## 2. The "Dirty Dozen" Attack Payloads

1. **Auto-Confirmed Booking**: Customer sends `{ status: "Confirmed", ... }` on `bookings` create → `PERMISSION_DENIED`.
2. **Auto-Paid Booking**: Customer sends `{ paymentStatus: "Paid", paymentReference: "fake_123", ... }` on `bookings` create → `PERMISSION_DENIED`.
3. **Owner Spoofing**: User A sends `{ userId: "userB", ... }` on `bookings` or `enquiries` create → `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Customer sends `{ isAdmin: true, discount: 999 }` on `users` or `bookings` create → `PERMISSION_DENIED`.
5. **Unverified Admin Email Spoof**: Caller with `email: "ayush.s.0226@inspiria.edu.in"` and `email_verified: false` tries to update `pricing/default` → `PERMISSION_DENIED`.
6. **Cross-Customer PII Read**: User A attempts `get` on `/users/userB` or `list` on `/bookings` without `where('userId', '==', userA)` → `PERMISSION_DENIED`.
7. **Price Tampering on Update**: Customer updates `estimatedTotal: 1` on their own booking → `PERMISSION_DENIED`.
8. **Terminal State Reopen**: Customer tries to set `status: "Pending"` on a `Completed` or `Cancelled` booking → `PERMISSION_DENIED`.
9. **Unauthorized Package Modification**: Non-admin tries to create/update `/packages/pkg-1` → `PERMISSION_DENIED`.
10. **ID Poisoning**: Attacker writes document ID containing spaces, slashes, or 500 chars → `PERMISSION_DENIED`.
11. **Fake Review Injection**: User creates a review referencing a `Pending` booking or another user's booking → `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: User submits `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` → `PERMISSION_DENIED`.
