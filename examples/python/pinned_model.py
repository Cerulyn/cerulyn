"""Pin an exact model version so production never switches silently."""
import os

import cerulyn

client = cerulyn.Client(api_key=os.environ["CERULYN_KEY"])

versions = client.models.get("cerulyn/embed-small").versions
pinned = f"cerulyn/embed-small@{versions[0].hash}"
print("using", pinned)

res = client.embed(model=pinned, input=["private, verifiable intelligence"], tier="zk")
assert res.attestation.verify()
print(len(res.vectors[0]), "dimensions")
