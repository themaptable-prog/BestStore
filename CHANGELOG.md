# v0.03 — Android corrective preview
- Separate master and confirmation length feedback and reveal controls.
- Brief masked creation-only background grace; existing unlock input clearing retained.
- TestLab version and source-section checks with diagnostic JSON.
- No encryption format changes; physical Android validation pending.

# v0.02 — targeted corrective preview
- Distinguish content/file/loopback from remote and embedded execution; require secure context and Web Crypto.
- Show persistent environment diagnostics.
- Force master passphrase mode for new vaults, retain legacy unlock modes.
- Transfer generated secret directly to master and confirmation fields; validate before encoding; preserve creation inputs on validation error.
- Add loopback-only Node launcher and 11 automated regression checks.
- Browser integration remains unverified.

# v0.01
- New confirmed master passphrase and 600,000 PBKDF2 iterations; legacy format read compatibility.
- Explicit linked-file destination, no automatic cache overwrite, conflict check, serialized writes and read-back decryption verification.
- Unsaved state, encrypted memory snapshot on lock, idle/background locking, cleared sensitive fields, masked password editor.
- Strict envelope and entry validation, file size limits, restricted CSP, remote unlock blocked, plaintext export disabled.
- Generator error state separated from secrets and final output checks; complete generator redesign deferred.
- Dependency-free core TestLab and compact JSON results; browser testing blocked in build environment.
