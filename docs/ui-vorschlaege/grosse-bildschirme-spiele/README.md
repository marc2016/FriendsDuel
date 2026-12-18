# Game pages on large screens (#98)

## Built (PR for #98)

**Undercover, admin, 1600 × 900, before and after**
<img src="admin-undercover-1600-before.png" width="640" alt="Undercover before">
<img src="admin-undercover-1600-after.png" width="640" alt="Undercover after">

**Tower defense, admin, 1366 × 768, before and after**
<img src="admin-turmverteidigung-1366-before.png" width="640" alt="Tower defense before">
<img src="admin-turmverteidigung-1366-after.png" width="640" alt="Tower defense after">

**Picture zoom, admin, 1920 × 1080, before and after**
<img src="admin-bildzoom-1920-before.png" width="640" alt="Picture zoom before">
<img src="admin-bildzoom-1920-after.png" width="640" alt="Picture zoom after">

**Taboo, admin, 1920 × 1080, before and after**
<img src="admin-tabu-1920-before.png" width="640" alt="Taboo before">
<img src="admin-tabu-1920-after.png" width="640" alt="Taboo after">

**Survey board, player, 1600 × 900, before and after**
<img src="player-umfragebrett-1600-before.png" width="640" alt="Survey board before">
<img src="player-umfragebrett-1600-after.png" width="640" alt="Survey board after">

## Proposal (mockups)

Mockups at 1600 × 900, page of the room admin. Taken with a copy of `scripts/readme-screenshots.cjs` in which Anna and Carla play on a 1600 × 900 window; for each `-vorschlag` picture the CSS in `mockup-css.js` was injected into the running app.

**Today, Undercover:** one phone column; the admin buttons and settings are below the fold (whole page shown).
<img src="undercover-vorher.png" alt="Undercover today" width="800">

**Proposal:** from the `lg` breakpoint the game page has two columns. Left, wide: round line and the game itself (word, hints, player list, board). Right: score, whose turn and time, the input field right below it, and the own team. The admin bar becomes one row at the bottom (Anhalten, Runde überspringen, Einstellungen). Root text a bit larger (18 px), as in #96. Everything fits without scrolling.
<img src="undercover-vorschlag.png" alt="Undercover proposal" width="800">

**Survey board:** the board gets the width of the left column, the answer field sits next to it.
<img src="umfrage-antwort-vorher.png" alt="Survey board today" width="800">
<img src="umfrage-antwort-vorschlag.png" alt="Survey board proposal" width="800">

**Who am I?:** question and player list left, voting state and input right.
<img src="werbinich-am-zug-vorher.png" alt="Who am I today" width="800">
<img src="werbinich-am-zug-vorschlag.png" alt="Who am I proposal" width="800">

**Player without admin rights, Majority wins:** same layout, just without the admin row.
<img src="mehrheit-mitspieler-vorschlag.png" alt="Majority wins proposal" width="800">

Open points for the implementation: check each game's phone view in the wide left column (lists can use two columns where they get long, e.g. Who am I? with many players), keep the phone layout unchanged below `lg`, add an e2e check that the game pages of all games do not scroll at 1600 × 900, and build on the layout of #96 so both share one breakpoint.
