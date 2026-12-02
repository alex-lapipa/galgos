CREATE TABLE IF NOT EXISTS galgo.corpus_rollback (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  replaced_by_run_id uuid NOT NULL REFERENCES galgo.ingestion_runs(id),
  restored_run_id uuid NOT NULL REFERENCES galgo.ingestion_runs(id),
  documents jsonb NOT NULL,
  chunks jsonb NOT NULL,
  graph_nodes jsonb NOT NULL,
  graph_edges jsonb NOT NULL
);
