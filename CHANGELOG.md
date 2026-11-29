# BestStore v0.06
- Optional random 256-bit emergency recovery key and authenticated BestStore-v3 envelope; v1/v2 readers retained.
- Separate-copy enrolment and recovery-authorised master reset, without overwriting the source.
- Multiple encrypted session snapshots and opt-in IndexedDB snapshot storage; no retained file handles.
- Thirteen new core tests (70 total); browser workflow remains pending.
- Full backup rotation, persistent device convenience unlock and sync are not yet implemented.

# v0.05
- Optional four-method session-only convenience unlock for v2 vaults.
- Master reauthentication and double entry for enrollment.
- Encrypted RAM snapshot, shared five-attempt limit, five-minute quick lock and 30-minute session deadline.
- Full lock and master rotation discard convenience state; no format change.
- Extended TestLab. Browser/device verification pending.

# v0.04
- New BestStore-v2 envelope: random data key, authenticated AES-GCM wrapping, PBKDF2-SHA256 600,000 iterations, encrypted private metadata.
- New vaults retain only a non-extractable data key and wrapped-key header after unlock; v1 compatibility retained.
- Explicit migration/master change creates a new copy, rotates the data key, verifies new master, preserves original disk file. V2 requires current master; v1 uses authenticated session.
- Persistent clipboard status feedback.
- TestLab: 46 passing core tests, including 11 v2 cases. Browser integration remains unverified.
- Development preview; no recovery/quick unlock or automated backup rotation yet.

# v0.03
Android creation input feedback, clipboard-independent transfer, TestLab version checking. User confirmed desktop and mobile creation workflow.
