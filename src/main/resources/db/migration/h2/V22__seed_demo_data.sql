-- ============================================================================
-- V22__seed_demo_data.sql (Ambiente Demo H2)
-- Senha padrão para todas as contas: 123456
-- Hash BCrypt ($2a$10$): $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
-- ============================================================================

-- 1. ENDEREÇOS (addresses)
INSERT INTO addresses (id, cep, state, city, neighborhood, street, number, complement) VALUES
    (1, '59064902', 'RN', 'Natal', 'Lagoa Nova', 'Avenida Senador Salgado Filho', '3000', 'Bloco A'),
    (2, '59015000', 'RN', 'Natal', 'Petrópolis', 'Avenida Hermes da Fonseca', '1250', 'Galpão 2'),
    (3, '01310100', 'SP', 'São Paulo', 'Bela Vista', 'Avenida Paulista', '1578', 'Apto 42');

-- 2. PUBLICADORES (publisher) -> 1 ADMIN, 1 USER, 1 SHELTER
INSERT INTO publisher (id, email, password, active, role, phone, address_id) VALUES
    (1, 'admin@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', TRUE, 'ADMIN', '84999990001', 1),
    (2, 'user@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', TRUE, 'USER', '84999990002', 3),
    (3, 'abrigo@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', TRUE, 'SHELTER', '84999990003', 2);

-- 3. USUÁRIOS (users) -> Admin e Usuário comum (JOINED com publisher)
INSERT INTO users (id, name, cpf, user_photo, birth, genre) VALUES

-- 4. ABRIGO (shelters) -> JOINED com publisher
    (1, 'Administrador Sistema', '11122233344', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde', '1995-05-15', 'MALE'),
    (2, 'Mariana Costa', '55566677788', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330', '1998-09-22', 'FEMALE');
INSERT INTO shelters (id, shelter_name, cnpj) VALUES
    (3, 'Abrigo Patinhas Felizes', '12345678000199');

INSERT INTO shelter_photos (shelter_id, display_order, url) VALUES
    (3, 0, 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b');

-- 5. PETS (pets - SINGLE_TABLE com pet_type = DOG / CAT)
INSERT INTO pets (id, name, description, weight, birth, estimated_birth, genre, castration, pet_type, breed, adopted, active) VALUES
                                                                                                                                  (1, 'Thor', 'Cachorro dócil, muito brincalhão e acostumado com crianças e passeios na guia.', 18.5, '2023-04-10', FALSE, 'MALE', 'CASTRATED', 'DOG', 'SRD', FALSE, TRUE),
                                                                                                                                  (2, 'Luna', 'Gatinha carinhosa, tranquila, usa caixa de areia e adora dormir no colo.', 4.2, '2024-01-15', TRUE, 'FEMALE', 'CASTRATED', 'CAT', 'SIAMESE', FALSE, TRUE);

-- 6. TRAITS E FOTOS DOS PETS
INSERT INTO general_traits (pet_id, trait) VALUES
    (1, 'LEASH_TRAINED'),
    (2, 'CALM'),
    (1, 'PLAYFUL'),
    (1, 'FRIENDLY'),
    (1, 'GOOD_WITH_CHILDREN'),
    (2, 'AFFECTIONATE'),
    (2, 'LITTER_TRAINED'),
    (2, 'APARTMENT_FRIENDLY');

INSERT INTO dog_traits (pet_id, trait) VALUES
    (1, 'COMPANION_DOG'),
    (1, 'WALKING_COMPANION');

INSERT INTO cat_traits (pet_id, trait) VALUES
    (2, 'LAP_CAT'),
    (2, 'PURRING');

INSERT INTO pet_photos (pet_id, display_order, url) VALUES
    (1, 0, 'https://images.unsplash.com/photo-1543466835-00a7907e9de1'),
    (2, 0, 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba');

-- 7. VACINAS APLICADAS NOS PETS (pet_vaccines - usa IDs 1, 8 e 55 da V20)
INSERT INTO pet_vaccines (id, pet_id, vaccine_id, applied_at, next_dose_at) VALUES
    (1, 1, 1, '2025-05-10', '2026-05-10'),
    (2, 1, 8, '2025-05-10', '2026-05-10'),
    (3, 2, 1, '2025-06-20', '2026-06-20'),
    (4, 2, 55, '2025-06-20', '2026-06-20');

-- 8. ADOÇÕES (adoptions) -> 1 publicada pelo Abrigo, 1 publicada pelo Usuário
INSERT INTO adoptions (id, title, status, posted_at, description, publisher_id, address_id, adopter_id, version) VALUES
    (1, 'Adoção responsável do Thor - porte médio', 'UP_FOR_ADOPTION', CURRENT_TIMESTAMP, 'O Thor foi resgatado e está pronto para ganhar uma família amorosa. Já está castrado e vacinado.', 3, 2, NULL, 0),
    (2, 'Luna procura um lar tranquilo em apartamento', 'UP_FOR_ADOPTION', CURRENT_TIMESTAMP, 'Estou me mudando para fora do país e busco um tutor responsável para a Luna.', 2, 3, NULL, 0);

-- 9. VÍNCULO ADOÇÃO <-> PET (adoption_pets)
INSERT INTO adoption_pets (id, adoption_id, pet_id) VALUES
    (1, 1, 1),
    (2, 2, 2);

-- 10. HISTÓRICO DE STATUS (adoption_status_history)
INSERT INTO adoption_status_history (adoption_id, status, changed_at) VALUES
    (1, 'UP_FOR_ADOPTION', CURRENT_TIMESTAMP),
    (2, 'UP_FOR_ADOPTION', CURRENT_TIMESTAMP);

-- 11. AJUSTE DAS SEQUENCES IDENTITY NO H2 (para novos cadastros via API não colidirem com os IDs inseridos acima)
ALTER TABLE addresses ALTER COLUMN id RESTART WITH 4;
ALTER TABLE publisher ALTER COLUMN id RESTART WITH 4;
ALTER TABLE pets ALTER COLUMN id RESTART WITH 3;
ALTER TABLE pet_vaccines ALTER COLUMN id RESTART WITH 5;
ALTER TABLE adoptions ALTER COLUMN id RESTART WITH 3;
ALTER TABLE adoption_pets ALTER COLUMN id RESTART WITH 3;