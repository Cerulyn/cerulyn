# Attestation

Every Cerulyn answer comes back with an **attestation**: a small object, signed inside the enclave, that lets anyone check which model ran, on which code, and what it returned.

## What it binds

| Field | Meaning |
|---|---|
| `model_hash` | Content hash of the exact model weights that ran. Not a name that could point to anything; the bytes themselves. |
| `node_image` | Measurement of the code the enclave booted. Proves the operator ran the published node image and nothing else beside the model. |
| `output_hash` | Hash of the answer, computed inside the enclave before it leaves the machine. |
| `quote` | Hardware-signed statement over the three values above, produced by the TEE. |
| `commitment` | Hash of the job record, anchored on the settlement chain. |

Change one character of the answer and the output hash no longer matches. Swap in a cheaper model and the model hash no longer matches. Run a modified node and the measurement no longer matches the published list.

## Shape of the object

```json
{
  "enclave": "sgx-tdx",
  "model_hash": "0x51d0...4a",
  "node_image": "0x7be2...c3",
  "output_hash": "0x9c1f...27",
  "quote": "0x04a1...e9",
  "anchored_in_block": 4182207
}
```

The full job record, available from `GET /jobs/{id}`, wraps this object together with the model ID, tier, timestamps and proof status. See the [API reference](API.md#the-job-object).

## How it is produced

```mermaid
flowchart LR
    W[Model weights] -->|hash| MH[model_hash]
    I[Node image] -->|measured at boot| NI[node_image]
    O[Model output] -->|hash inside enclave| OH[output_hash]
    MH & NI & OH --> Q{{Enclave signs quote}}
    Q --> A[Attestation]
    A -->|batched every 30 s| C[(On-chain commitment)]
```

1. At boot, the TEE measures the node image. Only nodes whose measurement appears on the published list may join the network.
2. When a job arrives, the enclave loads the model and confirms its content hash against the Vault.
3. After inference, the enclave hashes the output.
4. The enclave asks the hardware to sign a quote over `model_hash`, `node_image` and `output_hash`.
5. The attestation is returned with the answer, and a commitment to the job is queued for the chain.

## zk tier

For models under 50M parameters, the `zk` tier adds a zkML proof of the forward pass. The proof shows that the output is the correct result of running the committed model on the committed input, without trusting the chip. The attestation is still returned; the proof is attached when ready.

## What an attestation does not prove

It proves **what ran and what it returned**. It does not prove the answer is true, safe or useful. A verified wrong answer is still wrong. What changes is that the source of every answer is known and cannot be faked.
