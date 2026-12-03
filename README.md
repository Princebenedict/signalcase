# SignalCase

Your network failed. Your evidence shouldn't.

A consumer tool for documenting poor network service: incidents, measurements, evidence with SHA-256 fingerprints, complaint cases, printable reports, and optional commitments on X Layer testnet.

## Run it

1. `npm install`
2. `cp .env.example .env.local`
3. `npm run dev`
4. Open http://localhost:3000

## Deploy the contract (X Layer testnet)

1. Confirm chain ID, RPC and explorer in the official X Layer docs and fix `.env.local` if they differ.
2. Fund a test wallet with testnet OKB.
3. Put its key in `DEPLOYER_PRIVATE_KEY` (never commit it).
4. `npm run compile`
5. `npm run deploy:testnet`
6. Copy the printed address into `NEXT_PUBLIC_REGISTRY_ADDRESS`, restart.

## What works

- Landing page, workspace, incident recording with drafts and reference IDs
- Browser tests for latency, jitter and download; manual entry for upload and packet loss, clearly labelled
- Evidence hashing in the browser, search-free vault list, chain registration through a browser wallet
- Case workflow with status and activity log
- Case report that opens the print dialog (Save as PDF)
- Public verification page at `/verify/[evidence-id]`: reads the registry, rehashes a file locally, compares

## What is not done

- Accounts, server storage and RLS enforcement. `supabase/migrations/0001_init.sql` is the intended schema; the app currently stores data in browser localStorage and keeps file hashes, not files.
- TapeOut: not connected. Needs a taped-out validation circuit and processor on X Layer, and the eval call taken from the official TapeOut docs (`lib/tapeout.ts`).
- DeWEB hosting and TapeSend sharing: not investigated or integrated.
- Privacy policy and contact pages: not written.
- Rate limiting, tests and a deployed URL.
