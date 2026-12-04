# Glossary

| Term | Meaning |
|---|---|
| **Attestation** | Signed evidence, produced inside an enclave, that binds the model hash, node image and output hash of a job. |
| **Commitment** | A hash of a job record anchored on the settlement chain, used to verify the job later. |
| **Enclave** | An isolated, hardware-protected region of a processor whose memory the host cannot read. |
| **Gateway** | The public API entry point. Checks keys and payments, forwards ciphertext. |
| **Job ID** | Identifier of one request, for example `job_7Qm2c9`. Enough on its own to re-verify a result. |
| **Measurement** | A hash of the code an enclave booted. Compared against the published node image list. |
| **Model hash** | Content hash of a model's weights in the Vault. |
| **Model Vault** | Registry of signed, content-addressed models. |
| **Node image** | The published software that operators run inside the enclave. |
| **Operator** | An independent party that runs attested hardware and serves jobs for fees. |
| **Quote** | A hardware-signed statement produced by the TEE. |
| **Slashing** | Taking part of an operator's bond when it returns a result it cannot back. |
| **TEE** | Trusted execution environment. The hardware that provides enclaves. |
| **Tier** | The level of evidence requested: `tee` (quote) or `zk` (quote plus proof). |
| **x402** | A pay-per-request flow using HTTP `402 Payment Required` and a signed payment header. |
| **zkML** | Zero-knowledge proofs that a machine-learning computation was performed correctly. |
