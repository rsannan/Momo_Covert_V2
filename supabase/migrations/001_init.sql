CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE credential_slot AS ENUM ('primary', 'covert');
CREATE TYPE wallet_kind AS ENUM ('real', 'shadow');
CREATE TYPE session_mode AS ENUM ('normal', 'covert');
CREATE TYPE tx_type AS ENUM ('send', 'receive', 'cashout', 'airtime');
CREATE TYPE tx_status AS ENUM ('completed');
CREATE TYPE alert_status AS ENUM ('simulated');
CREATE TYPE covert_display_kind AS ENUM ('flat', 'percent');
CREATE TYPE alert_kind AS ENUM (
  'covert_login',
  'covert_send',
  'covert_safety'
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  msisdn varchar(20) NOT NULL UNIQUE,
  full_name varchar(120) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slot credential_slot NOT NULL,
  hash text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, slot)
);

CREATE TABLE wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind wallet_kind NOT NULL,
  balance_minor bigint NOT NULL DEFAULT 0,
  currency varchar(3) NOT NULL DEFAULT 'GHS',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, kind)
);

CREATE TABLE sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode session_mode NOT NULL,
  device varchar(160),
  ip varchar(64),
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz
);

CREATE INDEX sessions_user_idx ON sessions (user_id);

CREATE TABLE safety_settings (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  active boolean NOT NULL DEFAULT true,
  plan varchar(8) NOT NULL DEFAULT '3',
  display_kind covert_display_kind NOT NULL,
  display_value numeric NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id uuid NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  session_id uuid REFERENCES sessions(id) ON DELETE SET NULL,
  amount_minor bigint NOT NULL,
  type tx_type NOT NULL,
  status tx_status NOT NULL DEFAULT 'completed',
  counterparty varchar(160) NOT NULL,
  reference varchar(40) NOT NULL UNIQUE,
  note varchar(240),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX transactions_wallet_idx ON transactions (wallet_id, created_at DESC);

CREATE TABLE alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind alert_kind NOT NULL,
  status alert_status NOT NULL DEFAULT 'simulated',
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX alerts_created_idx ON alerts (created_at DESC);
