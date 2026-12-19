BEGIN;

ALTER TABLE jobs DROP CONSTRAINT IF EXISTS "FK_jobs_category";
ALTER TABLE category DROP CONSTRAINT IF EXISTS "FK_category_parent";

ALTER TABLE category
  ALTER COLUMN id TYPE integer USING id::integer,
  ALTER COLUMN parent_id TYPE integer USING parent_id::integer,
  ALTER COLUMN created_by TYPE integer USING created_by::integer,
  ALTER COLUMN modified_by TYPE integer USING modified_by::integer,
  ALTER COLUMN deleted_by TYPE integer USING deleted_by::integer;

ALTER TABLE jobs
  ALTER COLUMN category_id TYPE integer USING category_id::integer;

ALTER SEQUENCE category_id_seq AS integer;

ALTER TABLE category
  ADD CONSTRAINT "FK_category_parent"
  FOREIGN KEY (parent_id) REFERENCES category(id) ON DELETE SET NULL;

ALTER TABLE jobs
  ADD CONSTRAINT "FK_jobs_category"
  FOREIGN KEY (category_id) REFERENCES category(id) ON DELETE RESTRICT;

COMMIT;
