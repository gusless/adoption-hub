ALTER TABLE vaccines
    ADD COLUMN description VARCHAR(150);

ALTER TABLE vaccines
    DROP CONSTRAINT uk_vaccines_name;

ALTER TABLE vaccines
    ADD CONSTRAINT uk_vaccines_name_description UNIQUE NULLS NOT DISTINCT (name, description);