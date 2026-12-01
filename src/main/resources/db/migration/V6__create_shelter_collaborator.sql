CREATE TABLE shelter_collaborator (
    shelter_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,

    CONSTRAINT pk_shelter_collaborator PRIMARY KEY (shelter_id, user_id),
    CONSTRAINT fk_collaborator_shelter FOREIGN KEY (shelter_id) REFERENCES shelters(id) ON DELETE CASCADE,
    CONSTRAINT fk_collaborator_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);