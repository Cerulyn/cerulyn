# Cerulyn documentation

Technical documentation for the Cerulyn network: private, verifiable AI inference.

> Cerulyn is in active development and the network is not live yet. These documents describe the protocol design and the planned developer interface. Anything marked *planned* is a goal, not a shipped feature.

## Contents

| Document | What it covers |
|---|---|
| [Architecture](ARCHITECTURE.md) | Components, the lifecycle of a job, and how the pieces fit together |
| [Attestation](ATTESTATION.md) | The attestation object, what it binds, and how it is produced |
| [Verification](VERIFICATION.md) | How to verify a result in your backend, offline, or in a smart contract |
| [Privacy model](PRIVACY.md) | Who can see what, the encryption path, and the honest limits |
| [Operators and staking](OPERATORS.md) | How nodes join, what they stake, and when they get slashed |
| [Model Vault](MODEL_VAULT.md) | Content-addressed, signed models and version pinning |
| [API reference](API.md) | Endpoints, objects, errors, limits and x402 payments |
| [CER token](TOKEN.md) | Launch parameters, planned uses and safety notes |
| [Glossary](GLOSSARY.md) | Terms used across the docs |

## Reading order

New to Cerulyn? Read **Architecture → Attestation → Verification**. Building an app? Jump to the **API reference** and the [examples](../examples). Running hardware? Start with **Operators and staking**.

## Conventions

- Hashes are shown truncated, for example `0x9c1f...27`. Real values are full 32-byte hex strings.
- Job IDs look like `job_7Qm2c9`. Request IDs look like `req_d81k2x`.
- All timestamps are UTC, ISO 8601.
