# Privacy model

Most AI privacy policies come down to "trust us, we won't look." Cerulyn is designed so that sentence is not needed.

## Who can read a prompt

| Party | Sees | Why |
|---|---|---|
| **You** | Prompt and answer | Encrypted on your device, decrypted on return. |
| **The enclave** | Prompt, inside sealed memory only | Decrypted for that one job, never written out. |
| **The operator** | Ciphertext | Hosts the machine but cannot open the job. |
| **Cerulyn** | Ciphertext | Routes jobs. Routing does not need the content. |
| **The chain** | Hashes | Enough to verify later, nothing to read. |

## The encryption path

1. The client fetches the public key of an enclave whose attestation it has checked.
2. The request is encrypted to that key on the client.
3. Gateway and scheduler forward ciphertext only.
4. The enclave decrypts in sealed memory, runs the job, and encrypts the reply back to the client.

## Memory

Stored memories (`POST /memory`) are encrypted to the enclave and owned by the caller. They are decrypted only inside an enclave, only for a job that the owner sends. `DELETE /memory/{id}` erases a memory permanently.

## Logging

- Prompts and outputs are not stored or logged in readable form.
- Support works with the `request_id`, which identifies a request without revealing its content.

## Honest limits

- **Hardware trust.** The `tee` tier relies on the TEE vendor's hardware. If an enclave design is broken, that protection weakens. This is why nodes must pass attestation, why the node image is published, and why smaller models can use the `zk` tier, which does not depend on the chip.
- **Metadata.** Timing, request size and the model you call are visible to the gateway, as with any network service.
- **Your device.** Encryption starts on your device. A compromised client is outside what the network can protect.
