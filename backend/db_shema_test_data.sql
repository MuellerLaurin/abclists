-- 1. Setup: Aktiviert die UUID-Erweiterung für Primärschlüssel
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------
-- DUMMY-BENUTZER FÜR TESTDATEN
-- HINWEIS: Dies ist die UUID des manuell erstellten Benutzers in Supabase Auth.
-- ----------------------------------------------------------------------
-- Test User UUID: baf7911a-0949-4d3d-a742-19e62a926baa
-- E-Mail: testuser@example.com (wird fuer den Insert in auth.users benoetigt)

-- ----------------------------------------------------------------------
-- 2. abclists: Die Hauptliste mit Titel und Beschreibung
-- ----------------------------------------------------------------------
CREATE TABLE abclists (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid REFERENCES auth.users(id) NOT NULL, -- Verknüpfung mit dem Supabase-Auth-Benutzer
    title text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now()
);

COMMENT ON TABLE abclists IS 'Basisinformationen der ABC-Liste, verknuepft mit dem Ersteller (user_id).';

-- ----------------------------------------------------------------------
-- 3. abclist_versions: Ermöglicht mehrere Versionen der Hauptliste
-- ------------------------------------------------in ------------------
CREATE TABLE abclist_versions (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    abclist_id uuid REFERENCES abclists(id) ON DELETE CASCADE NOT NULL,
    version_number integer NOT NULL,
    is_latest boolean DEFAULT TRUE NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    -- Stellt sicher, dass die Versionsnummer innerhalb der abclist_id eindeutig ist
    UNIQUE (abclist_id, version_number)
);

COMMENT ON TABLE abclist_versions IS 'Verwaltet die Versionierung einer Liste.';

-- Index zur schnellen Suche der neuesten Version
CREATE INDEX idx_abclist_versions_latest ON abclist_versions (abclist_id) WHERE is_latest = TRUE;

-- ----------------------------------------------------------------------
-- 4. abclist_words: Die eigentlichen Einträge (Wörter, Beschreibung, Zähler) pro Version
-- ----------------------------------------------------------------------
CREATE TABLE abclist_words (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    version_id uuid REFERENCES abclist_versions(id) ON DELETE CASCADE NOT NULL,
    letter character(1) NOT NULL CHECK (letter ~ '^[A-Z]$'), -- Stellt sicher, dass nur einzelne Großbuchstaben (A-Z) erlaubt sind
    word_text text NOT NULL,
    description text,
    count integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    -- Optional: Index für schnelles Abrufen aller Wörter für einen Buchstaben in einer Version
    UNIQUE (version_id, letter, word_text)
);

COMMENT ON TABLE abclist_words IS 'Die Wörter mit Details, zugeordnet zu einer spezifischen Listenversion und einem Buchstaben.';


-- ----------------------------------------------------------------------
-- 5. VIEW: Vereinfacht die Abfrage der neuesten Versionen
-- ----------------------------------------------------------------------
CREATE OR REPLACE VIEW latest_abclists AS
SELECT
    v.*,
    l.user_id,
    l.title,
    l.description
FROM
    abclist_versions v
JOIN
    abclists l ON v.abclist_id = l.id
WHERE
    v.is_latest = TRUE;

COMMENT ON VIEW latest_abclists IS 'Zeigt alle ABC-Listen, beschraenkt auf die jeweils neueste Version (is_latest=TRUE).';


-- ----------------------------------------------------------------------
-- 6. TESTDATEN SEEDING
-- ----------------------------------------------------------------------

-- Benutzer-ID (vom Auth-System)
DO $$
DECLARE
    test_user_id uuid := 'baf7911a-0949-4d3d-a742-19e62a926baa';
    list_id_1 uuid;
    list_id_2 uuid; -- NEU: Variable für Liste 2
    version_id_1_v1 uuid;
    version_id_1_v2 uuid;
    version_id_2_v1 uuid; -- NEU: Variable für Version 1 der Liste 2
BEGIN
    -- *** SICHERSTELLUNG DES AUTH BENUTZERS ***
    -- Fügt den Test-Benutzer in auth.users ein, falls er nicht existiert (wichtig für Foreign Key).
    INSERT INTO auth.users (id, email, created_at, updated_at) 
    VALUES (test_user_id, 'testuser@example.com', now(), now())
    ON CONFLICT (id) DO NOTHING;
    -- ****************************************
    
    -- Liste 1: Technologie-Begriffe
    INSERT INTO abclists (user_id, title, description)
    VALUES (test_user_id, 'Tech Buzzwords (V1/V2)', 'Wichtige Begriffe aus der Welt der Softwareentwicklung.')
    RETURNING id INTO list_id_1;

    -- Version 1 der Liste 1
    INSERT INTO abclist_versions (abclist_id, version_number, is_latest)
    VALUES (list_id_1, 1, FALSE) -- V1 ist NICHT mehr die neueste
    RETURNING id INTO version_id_1_v1;

    -- Version 2 der Liste 1 (Neueste Version)
    INSERT INTO abclist_versions (abclist_id, version_number, is_latest)
    VALUES (list_id_1, 2, TRUE)
    RETURNING id INTO version_id_1_v2;

    -- Wörter für V1
    INSERT INTO abclist_words (version_id, letter, word_text, description, count) VALUES
    (version_id_1_v1, 'A', 'Agile', 'Iterative Entwicklungsmethode.', 15),
    (version_id_1_v1, 'B', 'Backend', 'Der Server-Teil einer Anwendung.', 20),
    (version_id_1_v1, 'C', 'Cloud', 'Remote-Server zur Datenspeicherung und -verarbeitung.', 8);

    -- Wörter für V2 (Hinzugefügt und geändert)
    INSERT INTO abclist_words (version_id, letter, word_text, description, count) VALUES
    (version_id_1_v2, 'A', 'API', 'Application Programming Interface.', 30), -- NEU (ersetzt Agile in der aktuellen Sicht)
    (version_id_1_v2, 'B', 'Backend', 'Der Server-Teil einer Anwendung (aktualisiert).', 25), -- UPDATE
    (version_id_1_v2, 'C', 'Container', 'Standardisierte Pakete von Software.', 12); -- NEU
    
    -- Liste 2: Koch-Begriffe
    INSERT INTO abclists (user_id, title, description)
    VALUES (test_user_id, 'Koch-Begriffe (V1)', 'Wichtige Begriffe aus der Küche.')
    RETURNING id INTO list_id_2; -- KORREKTUR: RETURNING id und Zuweisung zu neuer Variable

    -- Version 1 der Liste 2 (Neueste Version)
    INSERT INTO abclist_versions (abclist_id, version_number, is_latest)
    VALUES (list_id_2, 1, TRUE) -- Nutzung der neuen Listen-ID
    RETURNING id INTO version_id_2_v1; -- Nutzung der neuen Versions-ID Variable

    -- Wörter für Liste 2 (V1)
    INSERT INTO abclist_words (version_id, letter, word_text, description, count) VALUES
    (version_id_2_v1, 'D', 'Deglacieren', 'Flüssigkeit in eine heiße Pfanne geben.', 5),
    (version_id_2_v1, 'E', 'Emulsion', 'Fein verteiltes Gemisch aus zwei nicht mischbaren Flüssigkeiten.', 10);

END $$;
