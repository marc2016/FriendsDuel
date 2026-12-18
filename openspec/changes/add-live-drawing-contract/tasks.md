# Tasks

## 1. Ein Rundentyp zeichnet live, ohne bei jedem Strich den Raum zu speichern

- [x] 1.1 `RoundAction.DRAW` mit `maxInputLength()` 2.000, alle anderen Aktionen 200 (Spec „Live-Bedienung einer Zeichenfläche“ – „Längere Eingabe nur zum Zeichnen“). Prüfbar an `LiveDrawingContractAcceptanceTest`.
- [x] 1.2 `RoundStep.light`, durchgereicht über `Round`, `Match` (nicht leicht, wenn die Runde endet) und `RoomChange`; die Plattform schickt für einen leichten Schritt nur Effekte (Szenarien „Strichstück kommt nur als Effekt an“, „Nächste Sicht enthält die Striche“). Prüfbar an `LiveDrawingContractAcceptanceTest`.
- [x] 1.3 `RoomRegistry.changeLightly` und `saveIfUnsaved`; der Raum wird 2 Sekunden nach dem ersten ungespeicherten leichten Schritt, mit dem nächsten gewöhnlichen Schritt oder beim Herunterfahren gespeichert (Szenario „Gespeichert wird gebündelt“). Prüfbar an `RoomRegistryTest` und `LiveDrawingContractAcceptanceTest`.
- [x] 1.4 `useShowMomentsSinceView` in `web/src/connection/showMoments.ts`. Prüfbar an `showMoments.test.tsx`.
- [x] 1.5 `docs/rundentypen.md` beschreibt `DRAW`, die Grenze und leichte Schritte.
