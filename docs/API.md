# API reference

> Planned developer interface. Keys are issued through the portal once access opens.

Base URL: `https://api.cerulyn.dev/v1`. All requests and responses use JSON. All timestamps are UTC, ISO 8601.

## Authentication

```http
Authorization: Bearer crl_...
```

| Scope | Allows |
|---|---|
| `inference` | Call `/chat`, `/embed` and `/infer`, billed to your balance |
| `read` | Read jobs, attestations and the model list. No spending |
| `memory` | Create, read and delete stored memories |

Give each key only what it needs. A key that only verifies results cannot spend your balance. Revocation takes effect within a minute, and usage made with a revoked key is never billed.

## Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/chat` | Run a chat completion inside a TEE |
| `POST` | `/embed` | Create embeddings |
| `POST` | `/infer` | Run a non-LLM model from the Vault |
| `GET` | `/jobs/{id}` | Fetch a job with its attestation and proof status |
| `GET` | `/models` | List models, filterable by tier |
| `GET` | `/models/{id}` | Versions, hashes and tiers of one model |
| `POST` | `/memory` | Create an encrypted memory owned by the caller |
| `DELETE` | `/memory/{id}` | Erase a stored memory permanently |

## POST /chat

| Field | Type | Description |
|---|---|---|
| `model` | string | **Required.** A Vault model ID, optionally pinned with `@hash` |
| `messages` | array | **Required.** Objects with `role` (`system`, `user`, `assistant`) and `content` |
| `tier` | string | `tee` (default) or `zk` where the model supports it |
| `max_tokens` | integer | Upper limit on the answer length |
| `temperature` | number | 0 to 2 |
| `stream` | boolean | Server-sent events while the answer is generated |
| `memory_id` | string | Attach a stored memory, decrypted only inside the enclave |

```json
{
  "id": "job_7Qm2c9",
  "text": "Hello! How can I help?",
  "usage": { "input_tokens": 9, "output_tokens": 7 },
  "attestation": {
    "enclave": "sgx-tdx",
    "quote": "0x04a1...e9",
    "output_hash": "0x9c1f...27",
    "anchored_in_block": 4182207
  }
}
```

## The job object

Returned by `GET /jobs/{id}`. `proof` is `"pending"` until a zk proof is ready, and `null` for the `tee` tier.

```json
{
  "id": "job_7Qm2c9",
  "model": "cerulyn/llama-3.1-8b-tee@0x51d0...4a",
  "tier": "tee",
  "created_at": "2026-11-18T09:14:03Z",
  "output_hash": "0x9c1f...27",
  "attestation": { "enclave": "sgx-tdx", "quote": "0x04a1...e9" },
  "proof": null,
  "anchored_in_block": 4182207
}
```

## Pagination

List endpoints return up to 50 items and a `next_cursor`. Pass it as `?cursor=` for the next page. `null` means the end.

## x402 payments

Omit the `Authorization` header. The API responds with `402` and a quote in `X-Payment-Quote`. Retry with a signed `X-Payment` header. Quotes expire after 60 seconds. Spending is capped per request by design.

## Idempotency

Send an `Idempotency-Key` header with any `POST`. If a network error makes you retry, the same key returns the original job instead of running and billing it twice.

## Errors

```json
{
  "error": {
    "code": "tier_unavailable",
    "message": "No operator is currently serving this model on the zk tier.",
    "request_id": "req_d81k2x"
  }
}
```

| Status | Meaning | What to do |
|---|---|---|
| `400` | Invalid request body | Fix field names and types. Do not retry unchanged |
| `401` | Missing or invalid API key | Check the key and its scope |
| `402` | Payment required (x402) | Sign the quote and retry |
| `404` | Unknown model or job | Check the ID and pinned hash |
| `409` | Idempotency key reused with a different body | Use a new key |
| `429` | Rate limit reached (default 600 req/min per key) | Wait for `Retry-After` |
| `503` | No operator available for the tier | Back off, or fall back to `tee` |

## Limits

| Limit | Value |
|---|---|
| Request body | 4 MB |
| Messages per request | 256 |
| Rate limit | 600 requests per minute per key (default) |
| Output length | Model context and `max_tokens` |

Every response includes `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset`.

## Retrying safely

Retry `429` and `503` with exponential backoff (about 1 s, 2 s, 4 s, plus jitter), stop after five attempts, and always send an `Idempotency-Key`.
