# Verification

Verification answers one question: *did this exact answer come from this exact model, running the published code, on genuine secure hardware?*

## The four checks

| Check | Proves | Fails when |
|---|---|---|
| Hardware signature | The quote came from a real, up-to-date enclave. | The quote is forged or the hardware key is revoked. |
| Node measurement | The enclave ran the published, open-source node image. | The operator modified the software. |
| Output hash | The text you received is exactly what the enclave produced. | The answer was changed after it left the enclave. |
| Model hash | The answer came from the model version you asked for. | A different or modified model was used. |

## With the SDK

```python
res = client.chat(model="cerulyn/llama-3.1-8b-tee", messages=msgs, tier="tee")
assert res.attestation.verify()
```

```ts
const res = await client.chat({ model: "cerulyn/llama-3.1-8b-tee", messages, tier: "tee" });
if (!(await res.attestation.verify())) throw new Error("unverified result");
```

## Later, with only the job ID

Store the job ID next to the output. Months later, anyone can re-check it:

```python
cerulyn.verify_job("job_7Qm2c9")  # fetches the on-chain commitment and checks it
```

## In a smart contract

The settlement chain is EVM compatible, so a contract can refuse to act on anything unverified.

```solidity
interface ICerulynVerifier {
    function verify(bytes32 jobId, bytes32 outputHash) external view returns (bool);
}

require(verifier.verify(jobId, keccak256(output)), "unverified result");
```

A complete example contract is in [`examples/solidity`](../examples/solidity/CerulynConsumer.sol).

## Without the SDK

The verification steps are documented and the reference verifier is planned to be open source, so the same checks can be implemented in any language. You need:

1. The job record from `GET /jobs/{id}`.
2. The published list of trusted node image measurements.
3. The TEE vendor's root certificates, to validate the quote signature.

Then:

```
verify(job):
    quote   = parse(job.attestation.quote)
    assert  valid_signature(quote, vendor_roots)
    assert  quote.node_image  in trusted_measurements
    assert  quote.model_hash  == vault_hash(job.model)
    assert  quote.output_hash == H(received_output)
    assert  onchain_commitment(job.id) == H(job_record)
```

## Streaming

With `stream: true`, the attestation arrives in the final event, after the full output has been hashed. Never treat a streamed answer as verified until the last event.

## When verification fails

A failed verification is a signal, not a crash.

1. Log it with the `request_id`.
2. Do not show the answer to the user.
3. Retry the request.

Repeated failures from one operator are reported to the network automatically.
