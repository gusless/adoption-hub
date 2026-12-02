CREATE TABLE adoption_status_history (
    adoption_id BIGINT NOT NULL,
    status VARCHAR(30) NOT NULL,
    changed_at TIMESTAMP NOT NULL,

    CONSTRAINT fk_adoption_status_history_adoption FOREIGN KEY (adoption_id) REFERENCES adoptions(id) ON DELETE CASCADE,
    CONSTRAINT chk_adoption_status_history_status CHECK ( status IN ('UP_FOR_ADOPTION', 'IN_PROGRESS', 'ADOPTED', 'CANCELED') )
);