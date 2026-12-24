# Tasks

## 1. Über Pixel liegt ein Röhrenbild, das jedes Gerät für sich abstellen kann

- [x] 1.1 Der Filter liegt im Look Pixel über Seiten, Spielen und Dialogen, lässt Klicks durch und fehlt in Trickfilm. Prüfbar: `web/e2e/crt-filter.spec.ts`.
- [x] 1.2 Text behält unter dem Filter auch in den Ecken mindestens 4,5 zu 1 Kontrast. Prüfbar: `web/e2e/crt-filter.spec.ts` misst die gezeichneten Bildpunkte.
- [x] 1.3 Startseite, Konto, Spielleitung und Zuschaueransicht haben einen Schalter; das Gerät merkt sich die Wahl, ohne Speicher gilt sie bis zum Neuladen. Prüfbar: `web/src/looks/crtFilter.test.tsx`, `web/e2e/crt-filter.spec.ts`.
- [x] 1.4 README und `docs/entwicklung.md` nennen Filter und Schalter.
