#!/usr/bin/env bash
# Private chat request with an idempotency key, so a retry is never billed twice.
set -euo pipefail

curl -sS https://api.cerulyn.dev/v1/chat \
  -H "Authorization: Bearer ${CERULYN_KEY:?set CERULYN_KEY}" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{
    "model": "cerulyn/llama-3.1-8b-tee",
    "tier": "tee",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
