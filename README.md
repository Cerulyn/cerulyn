<p align="center">
  <a href="https://www.cerulyn.dev">
    <img src="https://www.cerulyn.dev/assets/og.png" alt="Cerulyn: private, verifiable intelligence" width="100%">
  </a>
</p>

<p align="center">
  <img src="https://www.cerulyn.dev/assets/favicon.svg" alt="Cerulyn logo" width="72">
</p>

<h1 align="center">Cerulyn</h1>

<p align="center">
  <b>Private, verifiable AI infrastructure.</b><br>
  Models run inside sealed hardware. Every answer comes back with a proof anyone can check.
</p>

<p align="center">
  <a href="https://www.cerulyn.dev"><img alt="Website" src="https://img.shields.io/badge/Website-cerulyn.dev-22c3e6?style=for-the-badge&logo=googlechrome&logoColor=white&labelColor=0b3540"></a>
  <a href="https://x.com/CerulynAi"><img alt="X" src="https://img.shields.io/badge/X-@CerulynAi-eafbff?style=for-the-badge&logo=x&logoColor=white&labelColor=0b3540"></a>
  <a href="https://t.me/CerulynAi"><img alt="Telegram" src="https://img.shields.io/badge/Telegram-Join%20the%20community-5fd8f0?style=for-the-badge&logo=telegram&logoColor=white&labelColor=0b3540"></a>
</p>

<p align="center">
  <a href="https://www.cerulyn.dev/docs.html"><img alt="Docs" src="https://img.shields.io/badge/docs-read-8be6f7?style=flat-square&labelColor=0b3540"></a>
  <a href="https://www.cerulyn.dev/token.html"><img alt="CER token" src="https://img.shields.io/badge/token-%24CER-8be6f7?style=flat-square&labelColor=0b3540"></a>
  <img alt="Chain" src="https://img.shields.io/badge/chain-Robinhood%20Chain-8be6f7?style=flat-square&labelColor=0b3540">
  <img alt="Proofs" src="https://img.shields.io/badge/proofs-TEE%20%2B%20zkML-8be6f7?style=flat-square&labelColor=0b3540">
  <img alt="EVM" src="https://img.shields.io/badge/settlement-EVM%20compatible-8be6f7?style=flat-square&labelColor=0b3540">
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#documentation">Docs</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#security-tiers">Security tiers</a> ·
  <a href="#verification">Verification</a> ·
  <a href="#cer-token">CER token</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#community">Community</a>
</p>

---

## Overview

When you call a hosted AI model today, you trust the provider twice. You trust that they will not read or keep your prompt, and you trust that the answer really came from the model they named. Neither is something you can check.

**Cerulyn removes both kinds of trust.**

Cerulyn is a research lab and a network of independent operator nodes that run AI models inside trusted execution environments (TEEs). Prompts are decrypted only inside sealed hardware that the operator cannot inspect. Every response is signed by the enclave that produced it, smaller models also produce a zkML proof of the computation, and a commitment to every job is anchored on chain so the result can be re-checked months later using only its job ID.

| | What you get | What it means |
|---|---|---|
| 🔒 | **Confidentiality** | Your input is encrypted to the enclave. Operators, Cerulyn staff and cloud providers see only ciphertext. |
| ✅ | **Integrity** | The response is bound to a hashed model version and a measured node image. A swapped or modified model is detected. |
| ⛓️ | **Auditability** | A commitment to each job is anchored on chain. Anyone can verify the result later with just the job ID. |

> **Status:** Cerulyn is in active development. The network is not live yet. The docs and the whitepaper summary are published, and every milestone is announced on [X](https://x.com/CerulynAi) and [Telegram](https://t.me/CerulynAi) before it ships.

---

## Documentation

| | Document | What it covers |
|---|---|---|
| 📄 | [**Whitepaper summary**](WHITEPAPER.md) | Problem, approach, threat model and limitations |
| 🏗️ | [Architecture](docs/ARCHITECTURE.md) | Components, job lifecycle, failure behaviour |
| 🔏 | [Attestation](docs/ATTESTATION.md) | What every answer carries and how it is produced |
| ✅ | [Verification](docs/VERIFICATION.md) | Verify in your backend, later by job ID, or in a contract |
| 🔒 | [Privacy model](docs/PRIVACY.md) | Who can see what, and the honest limits |
| ⚖️ | [Operators and staking](docs/OPERATORS.md) | Joining, bonding, rewards and slashing |
| 🗄️ | [Model Vault](docs/MODEL_VAULT.md) | Signed, content-addressed models and pinning |
| 🔌 | [API reference](docs/API.md) | Endpoints, objects, errors, limits, x402 |
| 🪙 | [CER token](docs/TOKEN.md) | Launch parameters, planned uses, safety |
| 📚 | [Glossary](docs/GLOSSARY.md) | Terms used across the docs |
| 🧪 | [Examples](examples) | Python, TypeScript, Solidity and cURL |
| 🗺️ | [Roadmap](ROADMAP.md) | What is done, in progress and planned |

---

## Products

| Product | Description |
|---|---|
| **Cerulyn Network** | The network for full-stack, verifiable AI. Independent operators, attested hardware, on-chain settlement. |
| **Model Vault** | Signed AI models, identified by hash and served on chain. Pin an exact version so it never changes under you. |
| **Cerulyn SDK** | Build verifiable agents, workflows and apps in Python or TypeScript. |
| **Whisper** | Private chat. Your conversation never leaves the enclave. |

### Built for

- **DeFi risk agents** that rebalance liquidity using forecasts any LP can verify.
- **Private copilots** whose memory is decrypted only inside an enclave, only for you.
- **On-chain oracles** that deliver model outputs to smart contracts with the proof attached.
- **Robotics autonomy** with tamper-proof decision logs for machines that act in the physical world.

---

## How it works

Every request follows the same five steps.

```mermaid
flowchart LR
    A[Client] -- "1. Submit<br/>encrypted to enclave key" --> B[Gateway]
    B -- "2. Schedule<br/>tier · model · stake" --> C[Operator node]
    subgraph TEE [Sealed enclave]
        C -- "3. Execute<br/>decrypt · run · sign" --> D[Signed quote]
    end
    D -- "4. Prove<br/>zkML for zk tier" --> A
    D -- "5. Anchor<br/>commitment every 30 s" --> E[(Settlement chain)]
    E -. "verify(jobId, outputHash)" .-> F[Anyone / any contract]
```

1. **Submit.** Your client encrypts the request to the public key of an attested enclave and sends it to the gateway.
2. **Schedule.** The scheduler picks an operator that supports the requested tier, has the model cached and has enough stake to cover a penalty.
3. **Execute.** The enclave decrypts the request, runs the model and signs a quote over the model hash, the node image and the output hash.
4. **Prove.** For the `zk` tier, a proof of the computation is generated. The output is returned first; the proof follows when it is ready.
5. **Anchor.** Commitments for every job are batched and anchored on the settlement chain every 30 seconds.

### Who can read your prompt

| Party | Sees |
|---|---|
| You | Prompt and answer |
| The enclave | Prompt, inside sealed memory only, for that one job |
| The operator | Ciphertext only |
| Cerulyn | Ciphertext only. We route jobs, we cannot open them |
| The chain | Hashes only. Enough to verify, nothing to read |

---

## Security tiers

Every request names a tier. The tier decides what evidence comes back with the answer, and therefore how much you have to trust the hardware.

| Tier | Evidence returned | Best for |
|---|---|---|
| `tee` | Signed enclave quote binding the model hash, node image and output hash. | Chat, agents and anything latency sensitive. |
| `zk` | The enclave quote **plus** a zkML proof of the forward pass. Available for models under 50M parameters. | Oracles, risk models and results a contract will act on. |

---

## Quickstart

> The interface below is the planned developer API. Keys are issued through the portal once access opens.

**1. Install the SDK**

```bash
pip install cerulyn
# or
npm install @cerulyn/sdk
```

**2. Set your key** (never commit it)

```bash
export CERULYN_KEY="crl_..."
```

**3. Send your first private request**

<details open>
<summary><b>Python</b></summary>

```python
import os, cerulyn

client = cerulyn.Client(api_key=os.environ["CERULYN_KEY"])

res = client.chat(
    model="cerulyn/llama-3.1-8b-tee",
    messages=[{"role": "user", "content": "Summarize this contract."}],
    tier="tee",
)

print(res.text)
print(res.attestation.verify())  # True
```
</details>

<details>
<summary><b>TypeScript</b></summary>

```ts
import { Cerulyn } from "@cerulyn/sdk";

const client = new Cerulyn({ apiKey: process.env.CERULYN_KEY });

const res = await client.chat({
  model: "cerulyn/llama-3.1-8b-tee",
  messages: [{ role: "user", content: "Summarize this contract." }],
  tier: "tee",
});

console.log(res.text);
console.log(await res.attestation.verify()); // true
```
</details>

<details>
<summary><b>cURL</b></summary>

```bash
curl https://api.cerulyn.dev/v1/chat \
  -H "Authorization: Bearer $CERULYN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "cerulyn/llama-3.1-8b-tee",
    "tier": "tee",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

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
</details>

**4. Keep the job ID.** Every response has an ID such as `job_7Qm2c9`. Store it next to the output. With the ID alone, you or anyone else can verify the answer later, even if the original response is lost.

### Paying without a key (x402)

Agents and browser apps should not hold long-lived secrets. With x402, a request without credentials receives a `402` response and a price quote. The client signs a payment for that exact quote and retries. Spending is capped per request by design.

---

## Verification

Verification checks that the quote was signed by genuine hardware, that the measured enclave runs the published node image, and that the output hash matches.

| Check | Proves | Fails when |
|---|---|---|
| Hardware signature | The quote came from a real, up-to-date enclave. | The quote is forged or the hardware key is revoked. |
| Node measurement | The enclave ran the published, open-source node image. | The operator modified the software. |
| Output hash | The text you received is exactly what the enclave produced. | The answer was changed after it left the enclave. |
| Model hash | The answer came from the model version you asked for. | A different or modified model was used. |

Anyone can repeat the check later with only the job ID:

```python
cerulyn.verify_job("job_7Qm2c9")  # fetches the on-chain commitment and checks it
```

### In a smart contract

The settlement chain is EVM compatible, so contracts can check a result directly.

```solidity
interface ICerulynVerifier {
    function verify(bytes32 jobId, bytes32 outputHash) external view returns (bool);
}

require(verifier.verify(jobId, keccak256(output)), "unverified result");
```

> A failed verification is a signal, not a crash. Log it, do not show the answer to the user, and retry. Repeated failures from one operator are reported to the network automatically.

### What verification does *not* prove

It proves **what ran and what it returned**. It does not prove the answer is correct. A verified wrong answer is still wrong. What changes is that you always know exactly where it came from.

---

## Operators and staking

Cerulyn does not run the models itself. Independent operators do, on their own machines. They behave for two reasons, and neither of them is trust.

1. **Their hardware has to vouch for them.** Before a node can take a single job, it must pass attestation: genuine secure hardware running the exact node image that is published. A modified node does not get in.
2. **They post a bond.** The scheduler only sends a job to an operator whose stake is large enough to cover the penalty if that job goes wrong.

| Outcome | Result |
|---|---|
| Answer backed by a valid quote or proof | Operator earns the job fee |
| Answer that cannot be backed | Part of the bond is slashed |
| Repeated failures | The node is flagged automatically |

The cheapest thing an operator can do is the honest thing. Operator staking with CER is planned for when the open operator set goes live; minimum bond and slashing amounts will be published once final.

---

## CER token

**CER** is the community token of the Cerulyn network, launched on the **Pons** launchpad on **Robinhood Chain**.

| | |
|---|---|
| **Ticker** | `$CER` |
| **Chain** | Robinhood Chain |
| **Launchpad** | Pons |
| **Total supply** | 1,000,000,000, fixed at launch, no minting afterwards |
| **Pool** | CER / ETH, open from the first block |
| **Presale** | None. No private round, no early allocation |
| **Dev tokens** | The team's launch buy is burned to the dead address; the burn tx is published at launch |
| **Official contract** | Published only on [cerulyn.dev/token](https://www.cerulyn.dev/token.html) and pinned on [X](https://x.com/CerulynAi) and [Telegram](https://t.me/CerulynAi) |

### Planned uses

These are goals, not live features. Each one is announced before it ships.

- Community votes on which open models are added to the Model Vault first.
- Early access to Whisper and the developer portal for holders.
- Operator staking once the open operator set is live.

> ⚠️ **Watch out for fake tokens.** Anyone can create a token called CER. The only official address is the one on the website. The team will never message you first, never ask for your seed phrase and never run a presale.

---

## Roadmap

| Phase | Focus | Status |
|---|---|---|
| **Foundation** | Protocol design, docs, whitepaper summary, website | ✅ Done |
| **Community** | X, Telegram, CER launch on Pons | 🔄 In progress |
| **Test network** | Gateway, scheduler and first attested operators; SDK preview | ⏳ Planned |
| **Model Vault** | Signed, hash-pinned models; community votes on additions | ⏳ Planned |
| **Open operators** | Permissionless operator set with CER staking and slashing | ⏳ Planned |
| **Whisper** | Private chat for everyone, memory decrypted only in the enclave | ⏳ Planned |

Dates are announced when they are certain, not before.

---

## This repository

This repository contains the documentation, whitepaper summary and examples for Cerulyn, together with the source of [cerulyn.dev](https://www.cerulyn.dev). The website is plain HTML, CSS and JavaScript with no build step.

```
.
├── README.md              You are here
├── WHITEPAPER.md          Whitepaper summary
├── ROADMAP.md             Milestones
├── CHANGELOG.md           Release notes
├── SECURITY.md            Vulnerability reporting
├── CONTRIBUTING.md        How to help
├── CODE_OF_CONDUCT.md     Community rules
├── LICENSE
├── docs/                  Technical documentation
│   ├── ARCHITECTURE.md
│   ├── ATTESTATION.md
│   ├── VERIFICATION.md
│   ├── PRIVACY.md
│   ├── OPERATORS.md
│   ├── MODEL_VAULT.md
│   ├── API.md
│   ├── TOKEN.md
│   └── GLOSSARY.md
├── examples/              Python, TypeScript, Solidity, cURL
├── index.html             Website: home
├── docs.html              Website: documentation
├── token.html             Website: CER token
├── blog.html · post.html  Website: blog
├── chat.html              Website: Whisper preview
├── legal.html · 404.html
├── robots.txt · sitemap.xml
└── assets/
    ├── css/               style.css, pages.css
    ├── js/                layout.js (shared header, footer, config), page scripts
    ├── favicon.svg
    └── og.png
```

### Run locally

```bash
git clone https://github.com/Cerulyn/cerulyn.git
cd cerulyn
python -m http.server 8080
```

Open <http://localhost:8080>.

### Configuration

Links and token details live in one place, `assets/js/layout.js`:

```js
social: { x: 'https://x.com/CerulynAi', telegram: 'https://t.me/CerulynAi', github: 'https://github.com/Cerulyn/cerulyn' },
token:  { ticker: 'CER', address: '', chain: 'Robinhood Chain' },
```

When `token.address` is empty, the site shows "coming soon" instead of a contract.

---

## FAQ

<details>
<summary><b>Is the network live?</b></summary>

Not yet. The docs and whitepaper summary are published. The test network is next, and it will be announced on X and Telegram when it opens.
</details>

<details>
<summary><b>Can Cerulyn read my prompts?</b></summary>

No. Prompts are encrypted to the enclave before they leave your device. Cerulyn routes jobs but only ever handles ciphertext.
</details>

<details>
<summary><b>What if the secure hardware itself is broken?</b></summary>

That is the honest limit of a TEE. It is why every node must pass attestation, why the node image is published so anyone can check it, and why smaller models get zkML proofs that do not depend on the chip at all.
</details>

<details>
<summary><b>Is there a presale or whitelist?</b></summary>

No. Anyone offering one is a scammer.
</details>

<details>
<summary><b>Where is the official CER contract?</b></summary>

Only on [cerulyn.dev/token](https://www.cerulyn.dev/token.html), pinned on [X](https://x.com/CerulynAi) and pinned in [Telegram](https://t.me/CerulynAi). Any other address is not ours.
</details>

---

## Security

If you find a vulnerability in the website, please do not open a public issue. Contact the team at **hello@cerulyn.dev** with the details and we will respond as soon as possible.

The team will never DM you first and will never ask for your seed phrase, private key or funds.

---

## Community

<p align="center">
  <a href="https://www.cerulyn.dev"><img alt="Website" src="https://img.shields.io/badge/cerulyn.dev-0b3540?style=for-the-badge&logo=googlechrome&logoColor=5fd8f0"></a>
  <a href="https://x.com/CerulynAi"><img alt="X" src="https://img.shields.io/badge/@CerulynAi-0b3540?style=for-the-badge&logo=x&logoColor=white"></a>
  <a href="https://t.me/CerulynAi"><img alt="Telegram" src="https://img.shields.io/badge/t.me/CerulynAi-0b3540?style=for-the-badge&logo=telegram&logoColor=5fd8f0"></a>
  <a href="mailto:hello@cerulyn.dev"><img alt="Email" src="https://img.shields.io/badge/hello@cerulyn.dev-0b3540?style=for-the-badge&logo=maildotru&logoColor=5fd8f0"></a>
</p>

| Channel | Link | For |
|---|---|---|
| Website | [cerulyn.dev](https://www.cerulyn.dev) | Docs, token, blog |
| X | [@CerulynAi](https://x.com/CerulynAi) | Announcements |
| Telegram | [t.me/CerulynAi](https://t.me/CerulynAi) | Community and support |
| GitHub | [Cerulyn/cerulyn](https://github.com/Cerulyn/cerulyn) | Docs, examples, website source |
| Email | [hello@cerulyn.dev](mailto:hello@cerulyn.dev) | Partnerships and security |

---

## Disclaimer

CER is a community token. It is not a share, a security or a claim on Cerulyn's revenue, and holding it gives no right to profits. Nothing in this repository is investment, financial or legal advice. Token prices can move sharply and can go to zero. Cerulyn is not affiliated with Robinhood or Pons.

## Contributing

Issues and suggestions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Security reports go through [SECURITY.md](SECURITY.md).

## License

© 2026 Cerulyn. All rights reserved. Code in [`examples/`](examples) is MIT licensed. See [LICENSE](LICENSE).

<p align="center">
  <br>
  <img src="https://www.cerulyn.dev/assets/favicon.svg" alt="" width="40"><br>
  <sub><b>Private by design. Verifiable by default.</b></sub>
</p>
