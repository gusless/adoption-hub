CREATE TABLE shelter_photos (
    shelter_id BIGINT NOT NULL,
    display_order INTEGER NOT NULL,
    url VARCHAR(500) NOT NULL,

    CONSTRAINT pk_shelter_photos PRIMARY KEY (shelter_id, display_order),
    CONSTRAINT fk_shelter_photos FOREIGN KEY (shelter_id) REFERENCES shelters(id) ON DELETE CASCADE,
);