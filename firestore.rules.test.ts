export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  expected: 'PERMISSION_DENIED';
  reason: string;
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Auto-Confirmed Booking',
    collection: 'bookings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Rule requires incoming().status == "Pending" on create.',
    payload: { status: 'Confirmed', paymentStatus: 'Payment Pending' },
  },
  {
    id: 2,
    name: 'Auto-Paid Booking',
    collection: 'bookings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Rule requires paymentStatus in ["Payment Pending", "Not Applicable"] and paymentReference == "".',
    payload: { status: 'Pending', paymentStatus: 'Paid', paymentReference: 'fake_razorpay_123' },
  },
  {
    id: 3,
    name: 'Owner Spoofing',
    collection: 'bookings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Rule enforces incoming().userId == request.auth.uid.',
    payload: { userId: 'another_user_uid' },
  },
  {
    id: 4,
    name: 'Shadow Field Injection',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Rule enforces keys().hasOnly([...]) strictly rejecting unknown fields.',
    payload: { isAdmin: true, role: 'superadmin' },
  },
  {
    id: 5,
    name: 'Unverified Admin Email Spoof',
    collection: 'pricing',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'isAdmin() checks request.auth.token.email_verified == true before comparing email.',
    payload: { couplePrice: 1, authEmailVerified: false },
  },
  {
    id: 6,
    name: 'Cross-Customer PII Read',
    collection: 'users',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'Rule restricts get/list on users strictly to request.auth.uid == userId || isAdmin().',
    payload: { targetUserId: 'victim_uid' },
  },
  {
    id: 7,
    name: 'Price Tampering on Update',
    collection: 'bookings',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Customer update branch allows only ["status", "updatedAt"] with status == "Cancelled".',
    payload: { estimatedTotal: 1 },
  },
  {
    id: 8,
    name: 'Terminal State Reopen',
    collection: 'bookings',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Rule blocks customer updates when existing().status in ["Completed", "Cancelled"].',
    payload: { existingStatus: 'Completed', status: 'Pending' },
  },
  {
    id: 9,
    name: 'Unauthorized Package Modification',
    collection: 'packages',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Rule allows create/update/delete on packages strictly for isAdmin().',
    payload: { price: 0 },
  },
  {
    id: 10,
    name: 'ID Poisoning',
    collection: 'bookings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId() rejects IDs over 128 chars or containing invalid characters.',
    payload: { bookingId: 'bad/id with spaces' },
  },
  {
    id: 11,
    name: 'Fake Review Injection',
    collection: 'reviews',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Rule requires referenced booking to exist, belong to caller, and have status == "Completed".',
    payload: { bookingId: 'pending_or_other_booking', rating: 5 },
  },
  {
    id: 12,
    name: 'Client Timestamp Forgery',
    collection: 'bookings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Rule enforces incoming().createdAt == request.time and updatedAt == request.time.',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
];
