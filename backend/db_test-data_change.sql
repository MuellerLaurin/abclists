INSERT INTO abclist_words (version_id, letter, word_text, description, count)
VALUES ('d667729c-5c55-4420-a20e-f43ccf547982', 'A', 'Agile', 'Iterative Entwicklungsmethode', 18)
ON CONFLICT (version_id, letter, word_text)
DO UPDATE SET description=EXCLUDED.description, count=EXCLUDED.count;
