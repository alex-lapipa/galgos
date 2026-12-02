ALTER TABLE galgo.documents
  ADD COLUMN IF NOT EXISTS parser_version text,
  ADD COLUMN IF NOT EXISTS expected_chunks integer CHECK (expected_chunks >= 0);

ALTER TABLE galgo.ingestion_runs
  ADD COLUMN IF NOT EXISTS corpus_fingerprint text;

CREATE TABLE IF NOT EXISTS galgo.corpus_publications (
  run_id uuid PRIMARY KEY REFERENCES galgo.ingestion_runs(id),
  corpus_fingerprint text NOT NULL,
  published_at timestamptz NOT NULL DEFAULT now(),
  previous_run_id uuid REFERENCES galgo.ingestion_runs(id)
);
