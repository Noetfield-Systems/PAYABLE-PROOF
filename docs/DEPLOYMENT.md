# PAYABLE PROOF deployment

Contract uses native USDC on Base and transfers directly from payer to recipient. It does not custody funds.

## Contract
Install Foundry, OpenZeppelin and forge-std, run forge test, then deploy script with USDC_ADDRESS and DEPLOYER_PRIVATE_KEY. Verify deployed source on BaseScan. Use Base USDC: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913.

## API
Create Cloudflare D1 database named payable-proof and apply apps/api/schema.sql. Set database_id in wrangler.toml. Configure BASE_RPC_URL, ALCHEMY_AUTH_TOKEN and DISCORD_WEBHOOK_URL as Worker secrets. Deploy with wrangler deploy. Set CONTRACT_ADDRESS and PUBLIC_BASE_URL in Worker variables.

## Indexing
Configure Alchemy Base activity webhook to POST transaction hashes to /v1/webhooks/alchemy. Worker independently fetches each successful transaction receipt and decodes logs only from configured contract address. The HMAC key must match the Alchemy signing configuration.

## Frontend
Configure NEXT_PUBLIC_PAYABLE_CONTRACT and NEXT_PUBLIC_API_URL. Build apps/web with npm run build and deploy to the existing payable.win frontend host.

## Acceptance
Verified BaseScan contract; successful USDC transfer between independent wallets; PaymentRecorded event; indexed D1 receipt; public receipt page; Discord distribution record.
