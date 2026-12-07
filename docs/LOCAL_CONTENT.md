# Local content and updates

The launcher never fetches an update from a network server. Select Check for update to inspect immediate subdirectories under `updates/`. ZIP archives are not scanned automatically: extract trusted candidate update files into a subdirectory first. Current installed version is 0.7.0. Stable numeric major.minor.patch versions only. For example:

```
updates/
  update-08/
    manifest.json
    payload/
      README.md
```

`manifest.json` schema:

```json
{
  "game": "octonion-spaceflight",
  "version": "0.8.0",
  "files": [{"path": "payload/README.md", "sha256": "<64 lowercase hexadecimal characters>"}]
}
```

Replace the placeholder hash with the actual SHA-256. PowerShell: `(Get-FileHash .\updates\update-08\payload\README.md -Algorithm SHA256).Hash.ToLower()`; Linux: `sha256sum updates/update-08/payload/README.md`. Or use `node stage_manifest.cjs updates/update-08 0.8.0 payload/README.md` (writes a new manifest only, refuses to overwrite one). The checker reports newer (verified listed files), not newer or invalid. It rejects invalid versions, invalid paths, out-of-folder real paths, non-regular final files, oversized listed files, and mismatched hashes. It inspects up to 100 immediate directory entries, manifests <=16 KiB, at most 100 listed files each <=32 MiB. Hashes only show integrity relative to the local manifest, not authenticity. Unlisted files are not checked. Nothing is applied, copied, installed, extracted or executed. To upgrade manually back up the old version and extract a trusted complete release to a fresh folder.

## Mods

Place JSON manifests directly in `client_mods/` or `server_mods/`. Example client manifest:

```json
{"id":"example.sensor-colours","name":"Sensor colours","kind":"client_mods","api":1}
```

Server catalogue uses kind `server_mods`. The corresponding settings menu lists valid metadata or errors. Manifest size <=16 KiB, up to 100 directory entries, no symlinked final manifest files. The fields identify proposed extension ownership, not permission to load scripts. Both directories are catalogues only; no code is run. Server mods are reserved for authority-side rules in future multiplayer. Client mods should eventually be restricted to local presentation and input. Future extension API needs explicit capabilities, dependencies, version constraints, deterministic validation, and rollback before loading untrusted content.
