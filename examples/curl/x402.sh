#!/usr/bin/env bash
# x402 flow: request without a key, receive a 402 quote, sign it, retry.
# `sign-quote` stands for your wallet or agent's signing step.
set -euo pipefail

BODY='{"model":"cerulyn/llama-3.1-8b-tee","messages":[{"role":"user","content":"Hello"}]}'

QUOTE=$(curl -sS -o /dev/null -D - https://api.cerulyn.dev/v1/chat \
  -H "Content-Type: application/json" -d "$BODY" \
  | awk -F': ' 'tolower($1)=="x-payment-quote"{print $2}' | tr -d '\r')

PAYMENT=$(sign-quote "$QUOTE")   # quotes expire after 60 seconds

curl -sS https://api.cerulyn.dev/v1/chat \
  -H "Content-Type: application/json" \
  -H "X-Payment: $PAYMENT" \
  -d "$BODY"
