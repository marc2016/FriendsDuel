-- Game content should make for a relaxed evening: no Holocaust, war, dictators, conquerors,
-- terror or disasters with many victims (AGENTS.md, "Game content"). The entries below
-- stay in the catalog but are switched off. Do not change this migration once it has been
-- delivered; switch further entries off with a new migration.

-- An answer refers to suicides on the track.
UPDATE questions SET enabled = false WHERE id IN ('q0005');

-- An answer is a Holocaust film or a war film.
UPDATE majority_questions SET enabled = false WHERE id IN ('maj-mk-0084', 'maj-mk-0144');

-- Conquerors, tyrants, war leaders and people known for the Nazi era or a war.
UPDATE whoami_terms SET enabled = false WHERE id IN (
  'wer-gk-0089', 'wer-gk-0091', 'wer-gk-0093', 'wer-gk-0095', 'wer-gk-0098', 'wer-gk-0099',
  'wer-gk-0107', 'wer-gk-0111', 'wer-gk-0116', 'wer-gk-0127', 'wer-gk-0128', 'wer-pr-0016'
);

-- Wars, battles, the Holocaust and disasters with many victims.
UPDATE estimation_questions SET enabled = false WHERE id IN (
  'est-de-0052', 'est-de-0053', 'est-de-0078', 'est-de-0084',
  'est-gt-0003', 'est-gt-0007', 'est-gt-0008', 'est-gt-0012', 'est-gt-0013', 'est-gt-0087',
  'est-gt-0161', 'est-gt-0184', 'est-gt-0185',
  'est-wn-0060', 'est-wn-0179', 'est-wn-0180', 'est-wn-0181'
);
