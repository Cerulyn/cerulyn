# Architecture

Cerulyn is a network of independent operator nodes that run AI models inside trusted execution environments (TEEs). A gateway receives requests, a scheduler routes them, enclaves execute them, and a settlement chain records a commitment to every job.

## Design goals

1. **Confidentiality.** No party except the requester and the enclave can read a prompt or its answer.
2. **Integrity.** Every answer is cryptographically bound to the exact model and code that produced it.
3. **Auditability.** Any result can be re-checked later, by anyone, using only its job ID.
4. **No single point of trust.** Cerulyn itself should not be able to read, alter or fake a result.

## Components

```mermaid
flowchart TB
    subgraph Client side
        APP[App / agent / SDK]
    end
    subgraph Cerulyn
        GW[API gateway<br/>keys · x402 · rate limits]
        SCH[Scheduler<br/>tier · model cache · stake]
        PW[Proof workers<br/>zkML]
    end
    subgraph Operators
        N1[Node A · TEE]
        N2[Node B · TEE]
        N3[Node C · TEE]
    end
    CH[(Settlement chain<br/>EVM compatible)]
    VAULT[(Model Vault<br/>content-addressed weights)]

    APP -->|encrypted request| GW --> SCH
    SCH --> N1 & N2 & N3
    VAULT -. signed weights .-> N1 & N2 & N3
    N1 -->|output + quote| APP
    N1 -->|zk jobs| PW -->|proof| APP
    N1 & PW -->|commitments| CH
```

| Component | Responsibility |
|---|---|
| **API gateway** | Receives requests, checks API keys or x402 payments, enforces rate limits, forwards ciphertext. Never sees plaintext. |
| **Scheduler** | Picks an operator that supports the requested tier, has the model cached and has enough stake to cover the penalty for that job. |
| **Operator node** | Attested machine running the published node image inside a TEE. Decrypts, runs the model, signs the result. |
| **Proof workers** | Generate zkML proofs of the forward pass for `zk` tier jobs on models under 50M parameters. |
| **Model Vault** | Stores signed, content-hashed model weights. Weights can be stored encrypted so only enclaves can load them. |
| **Settlement chain** | EVM-compatible chain that records job commitments and handles payments and staking. |
| **Portal** | Dashboard for keys, usage and billing. |

## Lifecycle of a job

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant G as Gateway
    participant S as Scheduler
    participant E as Enclave (operator)
    participant P as Proof worker
    participant L as Settlement chain

    C->>G: request encrypted to enclave key (+ tier, model)
    G->>S: route job (ciphertext only)
    S->>E: assign to qualified, staked operator
    E->>E: decrypt · run model · hash output
    E->>E: sign quote(model_hash, node_image, output_hash)
    E-->>C: encrypted output + attestation
    opt tier = zk
        E->>P: witness for proof
        P-->>C: zkML proof (follows the output)
    end
    E->>L: commitment, batched every 30 s
```

1. **Submit.** The client fetches the public key of an attested enclave and encrypts the request to it.
2. **Schedule.** The scheduler filters operators by tier support, model cache and stake, then assigns the job.
3. **Execute.** The enclave decrypts in sealed memory, runs the model and hashes the output.
4. **Attest.** The enclave signs a quote that binds the model hash, the measured node image and the output hash.
5. **Prove.** For `zk` jobs, a proof of the computation is generated. The output returns first; the proof follows.
6. **Anchor.** Job commitments are batched and anchored on chain every 30 seconds.

## Security tiers

| Tier | Evidence | Trust assumption | Typical latency cost |
|---|---|---|---|
| `tee` | Signed enclave quote | The TEE vendor's hardware and attestation service | Minimal |
| `zk` | Enclave quote **and** a zkML proof | Cryptography only, for the proven computation | Higher; proof arrives after the answer |

`zk` is available for models under 50M parameters, which covers forecasting, classification, risk scoring and small embedding models.

## Failure behaviour

- If proof workers are slow, `tee` answers still return normally and proofs catch up afterwards.
- If no operator is available for a tier, the API returns `503` instead of silently running the job on a weaker tier.
- A failed verification is treated as a signal. Repeated failures from one operator are reported to the network automatically and can lead to slashing.

## What lives in this repository

This repository contains the public website and the documentation. Node software, SDKs and contracts will be published in their own repositories as they are released.
