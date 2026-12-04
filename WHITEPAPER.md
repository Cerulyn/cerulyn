# Cerulyn: Private, Verifiable Intelligence

*Whitepaper summary · v0.9 · December 2026*

## Abstract

Hosted AI asks users to trust a provider twice: that it will not read or keep their prompts, and that its answers really came from the model it names. Neither claim can be checked today. Cerulyn is a network that removes both kinds of trust. Models run inside trusted execution environments operated by independent, staked operators. Prompts are encrypted to the enclave, so neither operators nor Cerulyn can read them. Every answer is returned with a hardware-signed attestation that binds the model, the node software and the output, smaller models additionally produce zkML proofs, and a commitment to every job is anchored on an EVM-compatible chain so any result can be re-checked later by anyone, including a smart contract.

## 1. Problem

1. **Confidentiality is a promise.** Prompts sent to hosted models are readable by the provider, its cloud and its staff. Privacy policies describe intentions, not guarantees.
2. **Provenance is invisible.** A response labelled with a model name carries no evidence that the named model produced it. Cheaper models, modified weights or edited outputs are undetectable.
3. **Results are not portable evidence.** An AI output cannot be handed to a third party, an auditor or a smart contract as proof of anything.

As AI agents begin to move funds, sign transactions and act in the physical world, these gaps move from inconvenient to unacceptable.

## 2. Approach

Cerulyn combines three mechanisms, each covering a weakness of the others.

| Mechanism | Provides | Limitation it addresses |
|---|---|---|
| Trusted execution environments | Confidentiality and fast, signed execution | Providers and operators can read data |
| zkML proofs | Hardware-independent correctness for small models | Trust in a single chip vendor |
| On-chain commitments | Durable, public, contract-readable evidence | Evidence that disappears with the provider |

Economic security is added on top: operators post a bond that can be slashed if they return results they cannot back.

## 3. System overview

- **Gateway** authenticates requests and forwards ciphertext.
- **Scheduler** assigns each job to an operator that supports the requested tier, has the model cached, and has stake large enough to cover the job's penalty.
- **Operators** run the published node image inside a TEE, decrypt and execute jobs, and sign attestations.
- **Proof workers** generate zkML proofs for `zk` tier jobs.
- **Model Vault** stores signed, content-addressed weights.
- **Settlement chain** records job commitments every 30 seconds and handles payment and staking.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## 4. Attestation

Each answer carries an attestation binding `model_hash`, `node_image` and `output_hash` under a quote signed by the TEE. Altering the output, substituting the model or modifying the node invalidates the quote. Verification requires only the job ID: the verifier fetches the on-chain commitment, the job record and the published measurement list. See [docs/ATTESTATION.md](docs/ATTESTATION.md).

## 5. Security tiers

| Tier | Evidence | Trust |
|---|---|---|
| `tee` | Hardware quote | TEE vendor |
| `zk` | Hardware quote + zkML proof (models < 50M parameters) | Cryptography for the proven computation |

Clients choose per request, trading latency for assurance where it matters, for example when a contract will act on the result.

## 6. Privacy

Requests are encrypted on the client to the public key of an attested enclave. Gateway, scheduler, operator and Cerulyn handle only ciphertext; the chain holds only hashes. Stored memories are encrypted to the enclave and decrypted only for jobs sent by their owner. See [docs/PRIVACY.md](docs/PRIVACY.md).

## 7. Operator economics

Operators earn fees for jobs backed by valid quotes or proofs. Jobs that cannot be backed cost part of the operator's bond. Because the scheduler only routes jobs to operators whose stake covers the penalty, the expected cost of cheating exceeds its possible gain. Staking catches dishonest execution, not poor model quality. See [docs/OPERATORS.md](docs/OPERATORS.md).

## 8. Payments

Requests are paid per call from an account balance or with x402: a request without credentials receives `402 Payment Required` and a quote, and the client retries with a signed payment for that exact quote. This lets agents and browser apps pay without holding long-lived secrets.

## 9. Token

CER is the community token of the network, launched on Pons on Robinhood Chain with a fixed supply of 1,000,000,000, a CER/ETH pool open from the first block, and no presale or private allocation. Planned uses are community votes on Vault additions, early access for holders, and operator staking once the open operator set is live. See [docs/TOKEN.md](docs/TOKEN.md).

## 10. Threat model

| Threat | Mitigation |
|---|---|
| Operator reads prompts | Encryption to the enclave; operator sees ciphertext |
| Operator swaps the model | `model_hash` in the quote; slashing |
| Operator modifies the node | Measurement check against the published image list |
| Output altered in transit | `output_hash` signed inside the enclave |
| Cerulyn disappears or lies | On-chain commitments verifiable without Cerulyn |
| TEE vulnerability | `zk` tier for small models; revocation of affected hardware; staking |

## 11. Limitations

- The `tee` tier is only as strong as the underlying hardware.
- zkML is practical today only for smaller models.
- Verification proves provenance, not truth. A verified wrong answer is still wrong.
- Network metadata such as timing and request size is visible to the gateway.

## 12. Status

Cerulyn is in development. The network is not live. Milestones are listed in [ROADMAP.md](ROADMAP.md) and announced on [X](https://x.com/CerulynAi) and [Telegram](https://t.me/CerulynAi) before they ship.
