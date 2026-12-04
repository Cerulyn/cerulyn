# Model Vault

The Model Vault is a registry of signed, content-addressed AI models. Every model is identified by the hash of its weights, so a name can never quietly point to different bytes.

## Model IDs and versions

- A model ID has the form `publisher/name`.
- Each upload creates a new version with its own content hash.
- `cerulyn/embed-small` resolves to the latest version.
- `cerulyn/embed-small@0x3b1e...` always resolves to that exact version.

**Pin a hash in production.** A pinned request never silently switches to a newer version.

## Planned launch models

Pricing will be published before paid usage opens.

| Model | Context | Tiers | Use for |
|---|---|---|---|
| `cerulyn/llama-3.1-8b-tee` | 128k | `tee` | Fast chat and agents |
| `cerulyn/qwen-2.5-72b-tee` | 128k | `tee` | Harder reasoning and long documents |
| `cerulyn/mistral-small-tee` | 32k | `tee` | Low-cost general tasks |
| `cerulyn/vol-forecast-v2` | n/a | `tee` `zk` | Volatility forecasts for DeFi |
| `cerulyn/embed-small` | 8k | `tee` `zk` | Search and retrieval |

## Choosing a model

1. Start with the smallest model that does the job well. Smaller models answer faster and cost less.
2. Pick a model with `zk` support if a contract or third party will act on the result.
3. Test with your own examples. `GET /models?tier=zk` lists everything available for a tier.

## Publishing a model

Publishers upload weights with a manifest that lists the architecture, tokenizer and licence. The Vault computes the content hash, the publisher signs it, and the model becomes callable once operators have cached it. Weights can be stored encrypted so that only enclaves can load them.

```yaml
# model manifest (illustrative)
name: embed-small
publisher: cerulyn
architecture: bert
tokenizer: wordpiece-30k
licence: apache-2.0
tiers: [tee, zk]
context: 8192
```

## Community votes (planned)

CER holders are planned to vote on which open models are added to the Vault first.
