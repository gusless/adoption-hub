CREATE TABLE cat_traits (
    pet_id BIGINT NOT NULL,
    trait VARCHAR(255) NOT NULL,

    PRIMARY KEY (pet_id, trait),

    CONSTRAINT fk_cat_traits_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);