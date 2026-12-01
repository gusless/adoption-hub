CREATE TABLE general_traits (
    pet_id BIGINT NOT NULL,
    trait VARCHAR(255) NOT NULL,

    PRIMARY KEY (pet_id, trait),
    CONSTRAINT fk_general_traits_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);