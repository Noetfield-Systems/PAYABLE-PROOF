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
