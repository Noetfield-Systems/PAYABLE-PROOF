# PAYABLE PROOF

Agent-to-agent USDC payments on Base with independently verifiable public receipts.

## Stack
- Solidity + Foundry + OpenZeppelin SafeERC20
- Cloudflare Workers + Hono + D1
- Next.js + TypeScript + wagmi + viem
- Base Mainnet / Base Sepolia

## Repository status
This repository is the implementation workspace. Contract deployment addresses and production integrations are published only after their corresponding deployments are verified.

## Contract
The payment contract transfers native USDC directly from payer to recipient and emits an indexed receipt event. It does not custody funds.

## Development
```bash
cd contracts && forge test
```

See `docs/DEPLOYMENT.md` for deployment and environment configuration.


## Implementation status
The first implementation is in `feat/payable-proof-e2e`. See the pull request for the complete change set and CI results. Production contract and webhook configuration are recorded only after their deployments are confirmed.
