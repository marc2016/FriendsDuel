# Tasks

## 1. Jeder Spieler wählt den Look seines Geräts

- [x] 1.1 Startseite und Dialog „Konto“ bieten „Wie im Raum“ und jeden Look an; das Gerät merkt sich die Wahl, ohne Speicher gilt sie bis zum Neuladen. Prüfbar: `web/src/looks/ownLook.test.tsx`.
- [x] 1.2 Der eigene Look geht dem des Raums vor; Zuschaueransicht und Admin-Bereich bleiben davon unberührt; der Raum-Admin sieht einen Hinweis. Prüfbar: `web/src/App.test.tsx`, `web/e2e/own-look.spec.ts`.
- [x] 1.3 Startseite, Bibliothek, Profil und Bestenliste halten auch in Trickfilm Kontrast und Breite ein. Prüfbar: `web/e2e/own-look.spec.ts`.
- [x] 1.4 `docs/entwicklung.md` beschreibt die Wahl.
