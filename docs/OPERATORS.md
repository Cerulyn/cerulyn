# Operators and staking

Cerulyn does not run the models itself. Independent operators do, on their own machines. The network is designed so that the cheapest thing an operator can do is the honest thing.

> Operator staking with CER is **planned** for when the open operator set goes live. Minimum bond and slashing amounts will be published once final.

## Joining the network

1. **Hardware.** A machine with a supported TEE.
2. **Attestation.** The node boots the published node image and produces a quote. Only measurements on the published list are accepted.
3. **Bond.** The operator posts a stake before serving any job.
4. **Model cache.** The operator caches the Vault models it wants to serve.

## Scheduling and stake

The scheduler only sends a job to an operator whose stake is large enough to cover the penalty if that job goes wrong. Bigger stakes can serve more sensitive or higher-value jobs.

## Rewards and penalties

| Outcome | Result |
|---|---|
| Answer backed by a valid quote or proof | Operator earns the job fee |
| Answer that cannot be backed by a valid quote or proof | Part of the bond is slashed |
| Repeated verification failures | The node is flagged automatically |
| Invalid or revoked hardware | The node cannot take jobs |

## What staking catches, and what it does not

Staking catches nodes that **lie about what they ran**: a swapped model, a modified node, a tampered output. It does not catch a model that is simply bad at its job. Model quality is a Vault and publisher question, not an operator one.

## Operator checklist (planned)

- [ ] Supported TEE hardware, firmware up to date
- [ ] Published node image, unmodified
- [ ] Bond posted from a dedicated wallet
- [ ] Monitoring for verification failures and `503` load
- [ ] Key management for the operator wallet kept outside the node
