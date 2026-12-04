"""Stream an answer and treat it as verified only after the final event."""
import os

import cerulyn

client = cerulyn.Client(api_key=os.environ["CERULYN_KEY"])
msgs = [{"role": "user", "content": "Explain enclave attestation in two sentences."}]

verified = False
for event in client.chat(model="cerulyn/llama-3.1-8b-tee", messages=msgs, stream=True):
    if event.type == "token":
        print(event.text, end="", flush=True)
    elif event.type == "done":
        verified = event.attestation.verify()

print("\n\nverified:", verified)
