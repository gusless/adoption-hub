CREATE TABLE users (
    id BIGINT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    cpf VARCHAR(11) NOT NULL UNIQUE,
    user_photo VARCHAR(500),
    birth DATE NOT NULL,
    genre VARCHAR(9) NOT NULL,

    CONSTRAINT fk_user_publisher FOREIGN KEY (id) REFERENCES publisher(id),
    CONSTRAINT chk_user_genre CHECK ( genre IN ('MALE', 'FEMALE', 'OTHER') ),
    CONSTRAINT uk_users_cpf UNIQUE (cpf)

);