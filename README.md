# GAIA CORE

`node gaia.mjs --self-test` verifies module registration, event delivery, and the OBSERVE → PROPOSE → VALIDATE → PROMOTE gate sequence. Import `GaiaCore` and `EventBus` to register capabilities and coordinate modules.

## Runtime requirements

- Node.js 20 or newer
- No third-party runtime dependencies

## Scope and safety

This repository starts with a small executable baseline. Integrations must be added behind explicit interfaces, validated inputs, least-privilege credentials, and reproducible tests. No secrets belong in source control.
