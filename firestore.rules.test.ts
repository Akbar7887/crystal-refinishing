// Dirty Dozen Security Rule Verification Specification (reference test cases)
// Note: Executed via Firebase Rules Emulator when available.

export const DIRTY_DOZEN_CASES = [
  { name: '1. Unauthenticated get on /leads/lead-1', expected: 'PERMISSION_DENIED' },
  { name: '2. Unauthenticated list on /leads', expected: 'PERMISSION_DENIED' },
  { name: '3. Non-admin authenticated list on /leads', expected: 'PERMISSION_DENIED' },
  { name: '4. Unverified admin email reading /leads', expected: 'PERMISSION_DENIED' },
  { name: '5. Public lead create with forged status Completed', expected: 'PERMISSION_DENIED' },
  { name: '6. Public lead create with shadow field isAdmin=true', expected: 'PERMISSION_DENIED' },
  { name: '7. Public lead create with client-forged createdAt timestamp', expected: 'PERMISSION_DENIED' },
  { name: '8. Public lead create with oversized photoDataUrl (>250KB)', expected: 'PERMISSION_DENIED' },
  { name: '9. Public lead create with invalid path leadId', expected: 'PERMISSION_DENIED' },
  { name: '10. Public or non-admin update on /leads/{leadId}', expected: 'PERMISSION_DENIED' },
  { name: '11. Non-admin privilege escalation creating /admins/{uid}', expected: 'PERMISSION_DENIED' },
  { name: '12. Admin update mutating immutable createdAt/type', expected: 'PERMISSION_DENIED' }
] as const;
