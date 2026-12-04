"""Send a private request to Cerulyn and verify the answer.

    pip install cerulyn
    export CERULYN_KEY="crl_..."
    python quickstart.py
"""
import os

import cerulyn

client = cerulyn.Client(api_key=os.environ["CERULYN_KEY"])

res = client.chat(
    model="cerulyn/llama-3.1-8b-tee",
    messages=[
        {"role": "system", "content": "You are a concise legal assistant."},
        {"role": "user", "content": "Summarize this contract in three bullet points."},
    ],
    tier="tee",
    max_tokens=300,
)

if not res.attestation.verify():
    raise SystemExit("Verification failed. Do not use this answer.")

print(res.text)
print()
print("job id     :", res.id)  # store this next to the output
print("output hash:", res.attestation.output_hash)
print("block      :", res.attestation.anchored_in_block)
