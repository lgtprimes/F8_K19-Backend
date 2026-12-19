BEGIN;

CREATE TABLE IF NOT EXISTS category (
  id BIGSERIAL PRIMARY KEY,
  parent_id BIGINT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by BIGINT NULL,
  modified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  modified_by BIGINT NULL,
  deleted_at TIMESTAMPTZ NULL,
  deleted_by BIGINT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "FK_category_parent"
    FOREIGN KEY (parent_id) REFERENCES category(id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "UQ_category_active_name"
  ON category(name)
  WHERE active = true AND deleted_at IS NULL;

COMMIT;
