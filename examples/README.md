# Examples

Reference examples for the planned Cerulyn developer interface.

> The network is not live yet. These examples show the intended API and will run once access opens.

| Folder | What it shows |
|---|---|
| [`python/`](python) | Private chat, streaming with verification, re-verifying a job by ID |
| [`typescript/`](typescript) | Private chat and verification in Node.js |
| [`solidity/`](solidity) | A contract that only acts on verified model outputs |
| [`curl/`](curl) | Raw HTTP requests, including the x402 payment flow |

Set your key before running anything:

```bash
export CERULYN_KEY="crl_..."
```

Never commit keys. Prefer x402 for browser and agent use.
