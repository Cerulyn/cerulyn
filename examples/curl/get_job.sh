#!/usr/bin/env bash
# Fetch a job record with its attestation and proof status.
set -euo pipefail
curl -sS "https://api.cerulyn.dev/v1/jobs/${1:-job_7Qm2c9}" \
  -H "Authorization: Bearer ${CERULYN_KEY:?set CERULYN_KEY}"
