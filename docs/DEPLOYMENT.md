# PAYABLE PROOF deployment

## Architecture
- Base Mainnet native USDC contract: direct payer-to-recipient ERC-20 transfer; PAYABLE never custodies funds.
- Next.js application and webhook API on Vercel.
- Neon Postgres stores independently verified receipts and distribution results.
- Alchemy Notify posts transaction activity to /api/webhooks/alchemy.
- Discord and X publish verified receipt URLs.

## Contract
Install Foundry, OpenZeppelin and forge-std, run forge test, then deploy script with USDC_ADDRESS and DEPLOYER_PRIVATE_KEY. Verify deployed source on BaseScan. Native Base USDC: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913.

## Database
Neon project: payable-proof. Database: payable_proof. Schema: apps/web/schema.sql. Set DATABASE_URL as a sensitive Vercel project environment variable.

## Vercel
Project root: apps/web. Configure BASE_RPC_URL, PAYABLE_CONTRACT_ADDRESS, NEXT_PUBLIC_PAYABLE_CONTRACT, NEXT_PUBLIC_SITE_URL and DATABASE_URL. Deploy the connected Git branch. Canonical app and receipt domain: proof.payable.win. Keep the existing payable.win website on its current host.

## Event indexing
Create an Alchemy Base activity webhook to POST confirmed transaction hashes to /api/webhooks/alchemy. Set ALCHEMY_AUTH_TOKEN to the webhook signing key. The handler verifies HMAC, fetches the transaction receipt from Base RPC, checks the configured contract address, decodes PaymentRecorded and stores the receipt idempotently.

## Distribution
Set DISCORD_WEBHOOK_URL for automatic Discord publication. Set X_ACCESS_TOKEN to an OAuth 2.0 user-context access token with tweet.write for X publication. Delivery results are recorded per receipt and platform.

## Acceptance
- Contract source verified on BaseScan.
- Real USDC payment succeeds between independent wallets.
- PaymentRecorded event exists in the transaction receipt.
- Webhook verifies and writes one receipt to Neon.
- Public /r/{receiptId} page resolves and links to BaseScan.
- Discord/X delivery is recorded when configured.
