# BestStore v0.04 — development preview
Use dummy data only; not independently audited. Open BestStore.html locally. Android may need `node LaunchBestStore.mjs` and the displayed loopback address. No npm dependencies; Node 22+.

## New format and master changes
New vaults use BestStore-v2: PBKDF2-SHA256 (600,000 iterations), a random 256-bit AES-GCM data key, authenticated password-based key wrapping and fresh random 96-bit data nonces. The original master bytes are released after unlock; a non-extractable data key stays in RAM until lock. Browser memory erasure cannot be guaranteed. Vault label and timestamps are inside encrypted contents. Older v1 files remain readable and retain their original authentication methods and format until explicitly upgraded. Older readers cannot open v2 files.

Change master / upgrade vault creates a new random data key and a separately encrypted copy. Enter the current master for v2, enter and confirm a new strong random passphrase, then save a new file or download a backup. For legacy vaults the unlocked session authorizes migration (including old PIN/gesture/colour files). Original disk files remain untouched. Verify the new file by locking and reopening before retiring the original. Old copies retain their old passwords; rotation cannot revoke already copied data. A minimum of 16 characters is not proof of sufficient randomness; use a strong externally generated passphrase or random password. The existing small wordlist is not yet upgraded.

## Storage
Link a new empty .enc file to save automatically where browser permission allows. Fallback imports are memory-only until linked or exported. Browser cache is read-only. Download requests are not proof of a saved file. Unsaved snapshots survive lock in RAM only, not browser closure. Linked files are checked for changes and reread/decrypted after writing; this is not atomic cross-device locking. Avoid simultaneous editing. Cloud-synced folders are optional, independent backups remain necessary.

## One-command verification
Run `node TestLab.mjs` in the extracted folder; it writes BestStore-TestResults.json. No personal vault needed. 46 core tests exercise extracted production code, not browser UI. Direct browser navigation in the build environment was blocked by administrator policy.

### One guided workflow (dummy data)
1. Open v0.04, create a vault using direct generator transfer (record dummy master), add one dummy entry, export the .enc, lock and reopen it.
2. Select Change master / upgrade vault, enter current master and a different dummy master twice. Download the new encrypted copy. Lock, import the new file, try old master (must fail), then new master (must work and retain entry). Original file must still open with old master. Optionally repeat using a disposable v1 file from v0.03 to verify migration.
3. Return TestLab JSON and pass/fail for this workflow on each device; report errors, never secrets.

Clipboard permission errors now remain visible instead of relying on transient toast. No clipboard auto-clear yet. Four quick-unlock methods, recovery key, backup rotation, multi-vault storage and browser automation remain pending. Do not replace a trusted password manager yet.
