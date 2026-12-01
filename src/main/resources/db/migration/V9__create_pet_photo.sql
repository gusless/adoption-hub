CREATE TABLE pet_photos (
    pet_id BIGINT NOT NULL,
    url VARCHAR(500) NOT NULL,
    display_order INTEGER NOT NULL,

    PRIMARY KEY (pet_id, display_order),
    CONSTRAINT fk_pet_photos_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);