CREATE TABLE shelters (
    id BIGINT PRIMARY KEY,
    shelter_name VARCHAR(250) NOT NULL,
    cnpj VARCHAR(14) NOT NULL UNIQUE,

    CONSTRAINT fk_shelter_publisher FOREIGN KEY (id) REFERENCES publisher(id) ON DELETE CASCADE,
);