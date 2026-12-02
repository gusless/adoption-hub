INSERT INTO vaccines (name, description, target_specie) VALUES
-- VACINAS PARA AMBOS
('Antirrábica', 'Raiva', 'BOTH'),
('Antirrábica - Rabisin-i', NULL, 'BOTH'),
('Antirrábica - Defensor', NULL, 'BOTH'),
('Antirrábica - Nobivac Rabies', NULL, 'BOTH'),
('Antirrábica - Rai-Vac I', NULL, 'BOTH'),
('Antirrábica - Biovet Raiva', NULL, 'BOTH'),


-- VACINAS PARA CACHORROS

-- Polivalentes / Múltiplas
('V8', 'Óctupla', 'DOG'),
('V10', 'Décupla', 'DOG'),
('V11', 'Undécupla', 'DOG'),
('V12', 'Duodécupla', 'DOG'),
('Vanguard Plus V8', NULL, 'DOG'),
('Vanguard Plus V10', NULL, 'DOG'),
('Vanguard HTLP 5/CV-L', NULL, 'DOG'),
('Nobivac DHPPI + L', NULL, 'DOG'),
('Nobivac DHPPI + L4', NULL, 'DOG'),
('Recombitek C6/CV', NULL, 'DOG'),
('Recombitek C8', NULL, 'DOG'),
('Duramune Max 5-CvK/4L', NULL, 'DOG'),
('Duramune Max 5/4L', NULL, 'DOG'),
('Canigen MHA2PPi/L', NULL, 'DOG'),
('Canigen MHA2PPi/LR', NULL, 'DOG'),
('Vencomax 8', NULL, 'DOG'),
('Vencomax 11', NULL, 'DOG'),
('Vencomax 12', NULL, 'DOG'),
('Poli-Star V8', NULL, 'DOG'),
('Poli-Star V10', NULL, 'DOG'),
('Elevencell Vac V11', NULL, 'DOG'),

-- Filhotes (Puppy / Primo-vacinação)
('Puppy DP', 'Cinomose e Parvovirose', 'DOG'),
('Nobivac Puppy DP', NULL, 'DOG'),
('Recombitek C4', NULL, 'DOG'),
('Vanguard Puppy', NULL, 'DOG'),

-- Tosse dos Canis (Traqueobronquite Infecciosa Canina)
('Gripe Canina', 'Injetável', 'DOG'),
('Gripe Canina', 'Intranasal', 'DOG'),
('Gripe Canina', 'Oral', 'DOG'),
('BronchiGuard', 'Injetável', 'DOG'),
('Bronchi-Shield III', 'Intranasal', 'DOG'),
('Bronchi-Shield Oral', NULL, 'DOG'),
('Nobivac KC', 'Intranasal', 'DOG'),
('Pneumodog', 'Injetável', 'DOG'),

-- Giárdia
('Giardíase Canina', NULL, 'DOG'),
('GiardiaVax', NULL, 'DOG'),

-- Leishmaniose Visceral Canina
('Leishmaniose Visceral Canina', NULL, 'DOG'),
('Leish-Tec', NULL, 'DOG'),

-- Leptospirose (Monovalentes / Reforços)
('Leptospirose Canina', 'L4', 'DOG'),
('Nobivac Lepto', NULL, 'DOG'),
('Nobivac L4', NULL, 'DOG'),

-- Outras Específicas Caninas
('Doença de Lyme', 'Borreliose', 'DOG'),
('Herpesvírus Canino', 'Eurican Herpes 205', 'DOG'),
('Coronavirose Canina', NULL, 'DOG'),
('Parvovirose Canina', 'Monovalente', 'DOG'),
('Cinomose Canina', 'Monovalente', 'DOG'),
('Adenovirose / Hepatite Infecciosa Canina', NULL, 'DOG'),
('Parainfluenza Canina', NULL, 'DOG'),
('Tétano Canino', 'Toxoide Tetânico', 'DOG'),


-- VACINAS PARA GATOS

-- Polivalentes Felinas (V3, V4, V5)
('V3', 'Tríplice Felina', 'CAT'),
('V4', 'Quádrupla Felina', 'CAT'),
('V5', 'Quíntupla Felina - com FeLV', 'CAT'),
('Felocell CVR', 'V3', 'CAT'),
('Felocell CVR-C', 'V4', 'CAT'),
('Feline 3', 'V3', 'CAT'),
('Feline 4', 'V4', 'CAT'),
('Purevax RCP', 'V3', 'CAT'),
('Purevax RCPCh', 'V4', 'CAT'),
('Purevax RCPCh FeLV', 'V5', 'CAT'),
('Nobivac Tricat Trio', 'V3', 'CAT'),
('Nobivac Ducat', NULL, 'CAT'),
('Feligen CRP', 'V3', 'CAT'),
('Feligen CRP/R', 'V3 + Raiva', 'CAT'),
('Bio-Feline V4', NULL, 'CAT'),
('Leucocell 2', 'FeLV', 'CAT'),
('Leucogen', 'FeLV Recombinante', 'CAT'),
('Purevax FeLV', NULL, 'CAT'),
('Nobivac FeLV', NULL, 'CAT'),

-- Específicas por Antígeno / Doença Felina
('Leucemia Viral Felina', 'FeLV', 'CAT'),
('Rinotraqueíte Viral Felina', 'Herpesvírus Felino - FHV-1', 'CAT'),
('Calicivirose Felina', 'FCV', 'CAT'),
('Panleucopenia Felina', 'FPV', 'CAT'),
('Clamidiose Felina', 'Chlamydophila felis', 'CAT'),
('Bordetelose Felina', 'Bordetella bronchiseptica', 'CAT'),
('Nobivac Bb', 'Bordetella Felina', 'CAT'),
('Peritonite Infecciosa Felina', 'PIF - Primucell FIP', 'CAT'),
('Imunodeficiência Viral Felina', 'FIV', 'CAT'),
('Dermatofitose Felina', 'Microsporum canis', 'CAT')
    ON CONFLICT ON CONSTRAINT uk_vaccines_name_description DO NOTHING;