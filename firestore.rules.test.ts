/**
 * Security Rules Verification Specification for Basma Magazine.
 * Run against Firebase Emulator Suite (@firebase/rules-unit-testing) when testing locally.
 */
export const DIRTY_DOZEN_CASES = [
  { name: '1. Unauthenticated Create', expects: 'PERMISSION_DENIED', auth: null },
  { name: '2. Non-Admin Signed-In Create', expects: 'PERMISSION_DENIED', auth: { uid: 'u2', email: 'visitor@example.com', email_verified: true } },
  { name: '3. Unverified Admin Email Spoof', expects: 'PERMISSION_DENIED', auth: { uid: 'u3', email: 'eng.abdullahahmed2007@gmail.com', email_verified: false } },
  { name: '4. Shadow Field Injection (isFeatured)', expects: 'PERMISSION_DENIED', extraField: { isFeatured: true } },
  { name: '5. Identity Spoofing (authorUid mismatch)', expects: 'PERMISSION_DENIED', override: { authorUid: 'another-uid' } },
  { name: '6. Invalid Axis Injection', expects: 'PERMISSION_DENIED', override: { axisId: 'unknown-axis' } },
  { name: '7. Unsafe Cover URI Scheme', expects: 'PERMISSION_DENIED', override: { coverImage: 'javascript:alert(1)' } },
  { name: '8. Oversized Title (>200 chars)', expects: 'PERMISSION_DENIED', override: { title: 'أ'.repeat(300) } },
  { name: '9. Empty Paragraphs Array', expects: 'PERMISSION_DENIED', override: { paragraphs: [] } },
  { name: '10. Forged createdAt Timestamp', expects: 'PERMISSION_DENIED', override: { createdAt: '2020-01-01T00:00:00Z' } },
  { name: '11. Immutable authorUid Modification on Update', expects: 'PERMISSION_DENIED', updateField: { authorUid: 'hijacked' } },
  { name: '12. Invalid Document ID Poisoning', expects: 'PERMISSION_DENIED', docId: 'bad$id!with/slashes' },
];
