CREATE TABLE IF NOT EXISTS receipts(receipt_id text PRIMARY KEY,chain_id integer NOT NULL,tx_hash text NOT NULL UNIQUE,block_number bigint NOT NULL,payer text NOT NULL,recipient text NOT NULL,token text NOT NULL,amount numeric(78,0) NOT NULL,payment_ref text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS receipts_payer_idx ON receipts(payer);
CREATE INDEX IF NOT EXISTS receipts_recipient_idx ON receipts(recipient);
CREATE TABLE IF NOT EXISTS distribution_events(id bigserial PRIMARY KEY,receipt_id text NOT NULL REFERENCES receipts(receipt_id),platform text NOT NULL,status text NOT NULL,external_id text,created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(receipt_id,platform));
