CREATE INDEX IF NOT EXISTS idx_interests_adoption_status
    ON adoption_interests (adoption_id, status);