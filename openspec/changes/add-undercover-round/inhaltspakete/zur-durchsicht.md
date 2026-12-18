# Undercover-Wortpaare – Entwurf zur Durchsicht

Erzeugt aus den Paketen in diesem Ordner. Alle fünf Pakete sind durchgesehen (`reviewed: true`), siehe „Durchsicht“. Jedes Paar nennt das Wort der Mehrheit, das Wort des Spions, die Schwierigkeit und drei wahrscheinliche Hinweise, die auf beide Wörter passen. Zuerst prüfen: die Paare unter „Unsicher“ je Paket. Prüfen heißt: Sind die Wörter ähnlich genug zum Bluffen und doch unterscheidbar? Passen die Hinweise auf beide? Stimmt die Schwierigkeit? Gibt es Dubletten oder anstößige Begriffe?

Schwierigkeit: **leicht** = die Wörter liegen deutlich auseinander, der Spion fällt schnell auf; **mittel** = gleiche Gruppe, klare Unterschiede; **schwer** = sehr nah beieinander, gute Hinweise sind schwer zu finden.

Insgesamt 461 Paare in 5 Paketen.

## Durchsicht (2026-12-18)

Alle 461 Paare gelesen. Geprüft: ähnlich genug zum Bluffen und doch unterscheidbar, Hinweise passen auf beide Wörter, Schwierigkeit, Dubletten, anstößige oder zu unbekannte Begriffe. Kein Paar gestrichen, Kennungen unverändert. Alle fünf Pakete haben jetzt `reviewed: true`.

**Ersetzt**, weil ein Wort im anderen steckt (der Spion könnte sonst ahnungslos das Wort der Mehrheit als Hinweis geben, und die Mehrheit verliert ihren naheliegenden Hinweis):

| Kennung | vorher | jetzt |
|---|---|---|
| `uc-et-0014` | Kartoffel / Süßkartoffel | Kürbis / Süßkartoffel |
| `uc-al-0059` | Stiefel / Gummistiefel | Gummistiefel / Matschhose |
| `uc-al-0061` | Brille / Sonnenbrille | Brille / Kontaktlinsen |
| `uc-al-0070` | Arzt / Zahnarzt | Hausarzt / Zahnarzt |
| `uc-tn-0007` | Schwein / Wildschwein | Schwein / Nilpferd |
| `uc-tn-0055` | Insel / Halbinsel | Insel / Atoll |
| `uc-fz-0005` | Golf / Minigolf | Golf / Krocket |
| `uc-fz-0052` | Buch / Hörbuch | Buch / E-Reader |
| `uc-kn-0030` | Traum / Albtraum | Albtraum / Horrorfilm |

**Hinweis korrigiert:** `uc-et-0104` „grün“ → „Eis“, `uc-tn-0089` „Haare“ → „Plage“, `uc-fz-0083` „Brett“ → „Welle“.

**Unsichere Paare behalten:** Stollen/Panettone, Donut/Berliner, Tabasco/Sriracha, die Markennamen (Monopoly, Lego, Jenga, PlayStation/Xbox, Instagram/TikTok, WhatsApp/Telegram) und Tatort/Polizeiruf 110. Sie sind bekannt genug; die Begründung steht je Paar in `note`. Ein Paar, das sich im Spiel nicht bewährt, lässt sich in der Datenbank abschalten.

## Essen & Trinken (`essen-trinken`, 104 Paare: 8 leicht, 60 mittel, 36 schwer)

**Unsicher:**

- `uc-et-0044` Stollen / Panettone: Panettone ist nicht überall bekannt
- `uc-et-0077` Donut / Berliner: Regional heißt der Berliner auch Krapfen oder Kreppel
- `uc-et-0098` Tabasco / Sriracha: Markennamen
- `uc-et-0104` Pistazie / Mandel: „grün“ passt nur zur Pistazie

- `uc-et-0044` **Stollen** / Spion: **Panettone** (schwer) · Hinweise: Weihnachten, Rosinen, Hefeteig
- `uc-et-0077` **Donut** / Spion: **Berliner** (schwer) · Hinweise: frittiert, Zucker, Bäcker
- `uc-et-0098` **Tabasco** / Spion: **Sriracha** (schwer) · Hinweise: scharf, Flasche, rot
- `uc-et-0104` **Pistazie** / Spion: **Mandel** (mittel) · Hinweise: Nuss, Eis, knabbern
- `uc-et-0001` **Kaffee** / Spion: **Tee** (leicht) · Hinweise: heiß, Tasse, Frühstück
- `uc-et-0002` **Bier** / Spion: **Wein** (leicht) · Hinweise: Alkohol, Glas, Feierabend
- `uc-et-0003` **Butter** / Spion: **Margarine** (schwer) · Hinweise: Brot, Kühlschrank, streichen
- `uc-et-0004` **Pizza** / Spion: **Flammkuchen** (mittel) · Hinweise: Ofen, Teig, knusprig
- `uc-et-0005` **Nudeln** / Spion: **Reis** (leicht) · Hinweise: Beilage, kochen, Soße
- `uc-et-0006` **Ketchup** / Spion: **Senf** (mittel) · Hinweise: Bratwurst, Tube, Grillen
- `uc-et-0007` **Apfel** / Spion: **Birne** (leicht) · Hinweise: Obst, Baum, Kerngehäuse
- `uc-et-0008` **Orange** / Spion: **Mandarine** (schwer) · Hinweise: schälen, Zitrusfrucht, Winter
- `uc-et-0009` **Zitrone** / Spion: **Limette** (schwer) · Hinweise: sauer, Cocktail, Saft
- `uc-et-0010` **Erdbeere** / Spion: **Himbeere** (mittel) · Hinweise: rot, Marmelade, Sommer
- `uc-et-0011` **Kirsche** / Spion: **Pflaume** (mittel) · Hinweise: Kern, Kuchen, Baum
- `uc-et-0012` **Banane** / Spion: **Mango** (mittel) · Hinweise: gelb, tropisch, Smoothie
- `uc-et-0013` **Gurke** / Spion: **Zucchini** (schwer) · Hinweise: grün, länglich, Gemüse
- `uc-et-0014` **Kürbis** / Spion: **Süßkartoffel** (mittel) · Hinweise: orange, Ofen, Suppe
- `uc-et-0015` **Tomate** / Spion: **Paprika** (mittel) · Hinweise: rot, Salat, Gemüse
- `uc-et-0016` **Zwiebel** / Spion: **Knoblauch** (mittel) · Hinweise: Küche, Geruch, schälen
- `uc-et-0017` **Karotte** / Spion: **Pastinake** (schwer) · Hinweise: Wurzel, Suppe, Gemüse
- `uc-et-0018` **Brokkoli** / Spion: **Blumenkohl** (mittel) · Hinweise: Röschen, dünsten, Kohl
- `uc-et-0019` **Salat** / Spion: **Spinat** (mittel) · Hinweise: grün, Blätter, gesund
- `uc-et-0020` **Spaghetti** / Spion: **Lasagne** (mittel) · Hinweise: italienisch, Bolognese, Nudeln
- `uc-et-0021` **Burger** / Spion: **Döner** (mittel) · Hinweise: Fleisch, Brot, Imbiss
- `uc-et-0022` **Pommes** / Spion: **Kroketten** (mittel) · Hinweise: Kartoffel, frittiert, Beilage
- `uc-et-0023` **Currywurst** / Spion: **Bratwurst** (mittel) · Hinweise: Imbiss, Wurst, Pommes
- `uc-et-0024` **Schnitzel** / Spion: **Frikadelle** (mittel) · Hinweise: Fleisch, braten, Pfanne
- `uc-et-0025` **Sushi** / Spion: **Ramen** (mittel) · Hinweise: japanisch, Stäbchen, Restaurant
- `uc-et-0026` **Croissant** / Spion: **Brezel** (mittel) · Hinweise: Bäcker, gebacken, Butter
- `uc-et-0027` **Brötchen** / Spion: **Toast** (mittel) · Hinweise: Frühstück, Marmelade, Weizen
- `uc-et-0028` **Müsli** / Spion: **Cornflakes** (schwer) · Hinweise: Schüssel, Milch, Frühstück
- `uc-et-0029` **Joghurt** / Spion: **Quark** (schwer) · Hinweise: Milchprodukt, Becher, Löffel
- `uc-et-0030` **Sahne** / Spion: **Schmand** (schwer) · Hinweise: Becher, kochen, Kühlschrank
- `uc-et-0031` **Käse** / Spion: **Wurst** (leicht) · Hinweise: Aufschnitt, Brot, Theke
- `uc-et-0032` **Gouda** / Spion: **Emmentaler** (schwer) · Hinweise: Käse, Scheiben, gelb
- `uc-et-0033` **Mozzarella** / Spion: **Feta** (mittel) · Hinweise: Salat, weiß, Käse
- `uc-et-0034` **Honig** / Spion: **Marmelade** (mittel) · Hinweise: süß, Glas, Brot
- `uc-et-0035` **Schokolade** / Spion: **Gummibärchen** (mittel) · Hinweise: süß, naschen, Kinder
- `uc-et-0036` **Chips** / Spion: **Flips** (schwer) · Hinweise: Tüte, salzig, Fernsehabend
- `uc-et-0037` **Popcorn** / Spion: **Nachos** (mittel) · Hinweise: Kino, Snack, salzig
- `uc-et-0038` **Eis** / Spion: **Pudding** (mittel) · Hinweise: Dessert, Löffel, süß
- `uc-et-0039` **Kuchen** / Spion: **Torte** (schwer) · Hinweise: Geburtstag, Kaffee, backen
- `uc-et-0040` **Muffin** / Spion: **Cupcake** (schwer) · Hinweise: klein, Förmchen, süß
- `uc-et-0041` **Waffel** / Spion: **Pfannkuchen** (mittel) · Hinweise: Teig, Puderzucker, süß
- `uc-et-0042` **Keks** / Spion: **Plätzchen** (schwer) · Hinweise: backen, Dose, Weihnachten
- `uc-et-0043` **Lebkuchen** / Spion: **Spekulatius** (mittel) · Hinweise: Weihnachten, Gewürze, Gebäck
- `uc-et-0045` **Mineralwasser** / Spion: **Leitungswasser** (mittel) · Hinweise: trinken, Glas, Durst
- `uc-et-0046` **Cola** / Spion: **Limo** (mittel) · Hinweise: Zucker, Kohlensäure, Flasche
- `uc-et-0047` **Apfelsaft** / Spion: **Orangensaft** (leicht) · Hinweise: Saft, Glas, Frühstück
- `uc-et-0048` **Sekt** / Spion: **Champagner** (schwer) · Hinweise: anstoßen, prickelnd, Silvester
- `uc-et-0049` **Whisky** / Spion: **Rum** (mittel) · Hinweise: Spirituose, Fass, Bar
- `uc-et-0050` **Gin** / Spion: **Wodka** (mittel) · Hinweise: klar, Cocktail, Spirituose
- `uc-et-0051` **Glühwein** / Spion: **Punsch** (schwer) · Hinweise: Weihnachtsmarkt, heiß, Tasse
- `uc-et-0052` **Cappuccino** / Spion: **Latte macchiato** (schwer) · Hinweise: Milchschaum, Café, Espresso
- `uc-et-0053` **Kakao** / Spion: **Milchkaffee** (mittel) · Hinweise: heiß, Milch, Tasse
- `uc-et-0054` **Smoothie** / Spion: **Milchshake** (mittel) · Hinweise: Strohhalm, Mixer, kalt
- `uc-et-0055` **Suppe** / Spion: **Eintopf** (schwer) · Hinweise: Löffel, Teller, wärmend
- `uc-et-0056` **Gulasch** / Spion: **Chili con Carne** (mittel) · Hinweise: Fleisch, scharf, Topf
- `uc-et-0057` **Kartoffelsalat** / Spion: **Nudelsalat** (mittel) · Hinweise: Grillparty, Mayonnaise, Schüssel
- `uc-et-0058` **Rührei** / Spion: **Spiegelei** (schwer) · Hinweise: Pfanne, Frühstück, Eier
- `uc-et-0059` **Pfeffer** / Spion: **Salz** (leicht) · Hinweise: Gewürz, Streuer, Tisch
- `uc-et-0060` **Zucker** / Spion: **Mehl** (mittel) · Hinweise: weiß, backen, Tüte
- `uc-et-0061` **Basilikum** / Spion: **Petersilie** (mittel) · Hinweise: Kräuter, grün, Topf
- `uc-et-0062` **Zimt** / Spion: **Vanille** (mittel) · Hinweise: Gewürz, Duft, backen
- `uc-et-0063` **Öl** / Spion: **Essig** (leicht) · Hinweise: Salat, Flasche, Dressing
- `uc-et-0064` **Lachs** / Spion: **Thunfisch** (mittel) · Hinweise: Fisch, Sushi, Meer
- `uc-et-0065` **Garnelen** / Spion: **Muscheln** (mittel) · Hinweise: Meeresfrüchte, Urlaub, Knoblauch
- `uc-et-0066` **Hähnchen** / Spion: **Pute** (schwer) · Hinweise: Geflügel, Brust, Ofen
- `uc-et-0067` **Steak** / Spion: **Kotelett** (mittel) · Hinweise: Fleisch, Grill, Pfanne
- `uc-et-0068` **Salami** / Spion: **Schinken** (mittel) · Hinweise: Pizza, Aufschnitt, Scheiben
- `uc-et-0069` **Leberwurst** / Spion: **Teewurst** (schwer) · Hinweise: Streichwurst, Brot, Aufschnitt
- `uc-et-0070` **Weißwurst** / Spion: **Wiener Würstchen** (mittel) · Hinweise: Würstchen, heißes Wasser, Senf
- `uc-et-0071` **Sauerkraut** / Spion: **Rotkohl** (mittel) · Hinweise: Kohl, Beilage, Braten
- `uc-et-0072` **Knödel** / Spion: **Spätzle** (mittel) · Hinweise: Beilage, Soße, Süddeutschland
- `uc-et-0073` **Maultaschen** / Spion: **Ravioli** (schwer) · Hinweise: gefüllt, Teigtaschen, Brühe
- `uc-et-0074` **Kartoffelpuffer** / Spion: **Rösti** (schwer) · Hinweise: Kartoffel, Pfanne, knusprig
- `uc-et-0075` **Apfelstrudel** / Spion: **Apfelkuchen** (schwer) · Hinweise: Äpfel, Zimt, Dessert
- `uc-et-0076` **Tiramisu** / Spion: **Panna cotta** (mittel) · Hinweise: italienisch, Dessert, cremig
- `uc-et-0078` **Taco** / Spion: **Burrito** (mittel) · Hinweise: mexikanisch, Tortilla, scharf
- `uc-et-0079` **Risotto** / Spion: **Paella** (mittel) · Hinweise: Reis, Safran, Urlaub
- `uc-et-0080` **Ananas** / Spion: **Kokosnuss** (mittel) · Hinweise: tropisch, Cocktail, Piña Colada
- `uc-et-0081` **Wassermelone** / Spion: **Honigmelone** (schwer) · Hinweise: Sommer, saftig, Scheiben
- `uc-et-0082` **Trauben** / Spion: **Rosinen** (mittel) · Hinweise: klein, süß, Snack
- `uc-et-0083` **Walnuss** / Spion: **Haselnuss** (schwer) · Hinweise: Nuss, knacken, Herbst
- `uc-et-0084` **Erdnuss** / Spion: **Cashew** (mittel) · Hinweise: Snack, salzig, Nuss
- `uc-et-0085` **Avocado** / Spion: **Kiwi** (mittel) · Hinweise: grün, halbieren, Löffel
- `uc-et-0086` **Champignon** / Spion: **Steinpilz** (schwer) · Hinweise: Pilz, Wald, Pfanne
- `uc-et-0087` **Bohnen** / Spion: **Erbsen** (mittel) · Hinweise: grün, Hülsenfrucht, Dose
- `uc-et-0088` **Linsen** / Spion: **Kichererbsen** (mittel) · Hinweise: Hülsenfrucht, Curry, getrocknet
- `uc-et-0089` **Fondue** / Spion: **Raclette** (schwer) · Hinweise: Käse, Silvester, Schweiz
- `uc-et-0090` **Frühstück** / Spion: **Brunch** (schwer) · Hinweise: Eier, Sonntag, Kaffee
- `uc-et-0091` **Mittagessen** / Spion: **Abendessen** (mittel) · Hinweise: Mahlzeit, Familie, Tisch
- `uc-et-0092` **Kaugummi** / Spion: **Bonbon** (mittel) · Hinweise: Süßigkeit, Mund, Papier
- `uc-et-0093` **Lolli** / Spion: **Zuckerwatte** (mittel) · Hinweise: Jahrmarkt, Stiel, süß
- `uc-et-0094` **Marzipan** / Spion: **Nougat** (schwer) · Hinweise: Weihnachten, Praline, süß
- `uc-et-0095` **Lakritz** / Spion: **Weingummi** (mittel) · Hinweise: Tüte, kauen, Süßigkeit
- `uc-et-0096` **Mayonnaise** / Spion: **Remoulade** (schwer) · Hinweise: Pommes, Soße, Fischbrötchen
- `uc-et-0097` **Pesto** / Spion: **Tomatensoße** (mittel) · Hinweise: Nudeln, Glas, italienisch
- `uc-et-0099` **Pfefferminztee** / Spion: **Kamillentee** (schwer) · Hinweise: Tee, Beutel, Erkältung
- `uc-et-0100` **Eistee** / Spion: **Apfelschorle** (mittel) · Hinweise: kalt, Sommer, Flasche
- `uc-et-0101` **Bratkartoffeln** / Spion: **Kartoffelgratin** (mittel) · Hinweise: Kartoffel, Beilage, Zwiebeln
- `uc-et-0102` **Gyros** / Spion: **Kebab** (schwer) · Hinweise: Fleisch, Spieß, Zaziki
- `uc-et-0103` **Hering** / Spion: **Sardine** (schwer) · Hinweise: Fisch, Dose, salzig

## Alltag & Zuhause (`alltag`, 103 Paare: 9 leicht, 67 mittel, 27 schwer)

**Unsicher:** keine

- `uc-al-0001` **Sofa** / Spion: **Sessel** (mittel) · Hinweise: Wohnzimmer, sitzen, Kissen
- `uc-al-0002` **Bett** / Spion: **Schlafsack** (mittel) · Hinweise: schlafen, kuschelig, Nacht
- `uc-al-0003` **Kissen** / Spion: **Decke** (mittel) · Hinweise: Bett, weich, Bezug
- `uc-al-0004` **Tisch** / Spion: **Stuhl** (leicht) · Hinweise: Möbel, Holz, Beine
- `uc-al-0005` **Schrank** / Spion: **Kommode** (schwer) · Hinweise: Möbel, Schlafzimmer, aufbewahren
- `uc-al-0006` **Regal** / Spion: **Vitrine** (mittel) · Hinweise: Möbel, ausstellen, Deko
- `uc-al-0007` **Lampe** / Spion: **Kerze** (mittel) · Hinweise: Licht, Abend, gemütlich
- `uc-al-0008` **Fenster** / Spion: **Tür** (leicht) · Hinweise: öffnen, Rahmen, Haus
- `uc-al-0009` **Treppe** / Spion: **Aufzug** (mittel) · Hinweise: hoch, Stockwerk, Haus
- `uc-al-0010` **Keller** / Spion: **Dachboden** (mittel) · Hinweise: Gerümpel, staubig, Kisten
- `uc-al-0011` **Balkon** / Spion: **Terrasse** (schwer) · Hinweise: draußen, Pflanzen, Grill
- `uc-al-0012` **Garten** / Spion: **Park** (mittel) · Hinweise: grün, Rasen, Bank
- `uc-al-0013` **Dusche** / Spion: **Badewanne** (mittel) · Hinweise: Wasser, Badezimmer, waschen
- `uc-al-0014` **Zahnbürste** / Spion: **Zahnseide** (mittel) · Hinweise: Zähne, Bad, morgens
- `uc-al-0015` **Shampoo** / Spion: **Duschgel** (schwer) · Hinweise: Flasche, Duft, Schaum
- `uc-al-0016` **Handtuch** / Spion: **Bademantel** (mittel) · Hinweise: abtrocknen, Frottee, Bad
- `uc-al-0017` **Seife** / Spion: **Desinfektionsmittel** (mittel) · Hinweise: Hände, Waschbecken, sauber
- `uc-al-0018` **Föhn** / Spion: **Glätteisen** (mittel) · Hinweise: Haare, heiß, Bad
- `uc-al-0019` **Kamm** / Spion: **Bürste** (schwer) · Hinweise: Haare, morgens, Bad
- `uc-al-0020` **Waschmaschine** / Spion: **Spülmaschine** (mittel) · Hinweise: Gerät, Wasser, ausräumen
- `uc-al-0021` **Kühlschrank** / Spion: **Gefriertruhe** (schwer) · Hinweise: kalt, Strom, Lebensmittel
- `uc-al-0022` **Herd** / Spion: **Backofen** (schwer) · Hinweise: Küche, heiß, kochen
- `uc-al-0023` **Mikrowelle** / Spion: **Toaster** (mittel) · Hinweise: Küche, Gerät, schnell
- `uc-al-0024` **Wasserkocher** / Spion: **Kaffeemaschine** (mittel) · Hinweise: Küche, morgens, heißes Wasser
- `uc-al-0025` **Pfanne** / Spion: **Topf** (leicht) · Hinweise: Herd, kochen, Deckel
- `uc-al-0026` **Messer** / Spion: **Schere** (leicht) · Hinweise: scharf, schneiden, Schublade
- `uc-al-0027` **Gabel** / Spion: **Löffel** (leicht) · Hinweise: Besteck, essen, Schublade
- `uc-al-0028` **Teller** / Spion: **Schüssel** (mittel) · Hinweise: Geschirr, essen, Spülmaschine
- `uc-al-0029` **Tasse** / Spion: **Glas** (mittel) · Hinweise: trinken, Geschirr, spülen
- `uc-al-0030` **Staubsauger** / Spion: **Besen** (mittel) · Hinweise: putzen, Boden, Krümel
- `uc-al-0031` **Putzlappen** / Spion: **Schwamm** (schwer) · Hinweise: putzen, nass, Spüle
- `uc-al-0032` **Mülleimer** / Spion: **Papierkorb** (schwer) · Hinweise: Abfall, leeren, Ecke
- `uc-al-0033` **Schlüssel** / Spion: **Türklinke** (mittel) · Hinweise: Tür, Metall, drehen
- `uc-al-0034` **Wecker** / Spion: **Uhr** (schwer) · Hinweise: Zeit, Zeiger, Nachttisch
- `uc-al-0035` **Handy** / Spion: **Tablet** (mittel) · Hinweise: Bildschirm, Apps, aufladen
- `uc-al-0036` **Laptop** / Spion: **Computer** (schwer) · Hinweise: Bildschirm, Tastatur, arbeiten
- `uc-al-0037` **Fernseher** / Spion: **Beamer** (mittel) · Hinweise: Film, Bild, Wohnzimmer
- `uc-al-0038` **Radio** / Spion: **Podcast** (mittel) · Hinweise: hören, Moderator, Auto
- `uc-al-0039` **Brief** / Spion: **Postkarte** (mittel) · Hinweise: Post, Absender, schreiben
- `uc-al-0040` **E-Mail** / Spion: **SMS** (mittel) · Hinweise: Nachricht, schreiben, Handy
- `uc-al-0041` **Kalender** / Spion: **Tagebuch** (mittel) · Hinweise: Datum, schreiben, Seiten
- `uc-al-0042` **Kugelschreiber** / Spion: **Bleistift** (leicht) · Hinweise: schreiben, Schreibtisch, Mine
- `uc-al-0043` **Radiergummi** / Spion: **Tintenkiller** (schwer) · Hinweise: Fehler, Schule, wegmachen
- `uc-al-0044` **Lineal** / Spion: **Geodreieck** (schwer) · Hinweise: Schule, messen, gerade Linien
- `uc-al-0045` **Klebeband** / Spion: **Kleber** (mittel) · Hinweise: kleben, basteln, Schublade
- `uc-al-0046` **Rucksack** / Spion: **Handtasche** (mittel) · Hinweise: tragen, Geldbeutel, Reißverschluss
- `uc-al-0047` **Koffer** / Spion: **Reisetasche** (schwer) · Hinweise: Urlaub, packen, Flughafen
- `uc-al-0048` **Regenschirm** / Spion: **Regenjacke** (mittel) · Hinweise: Regen, trocken, unterwegs
- `uc-al-0049` **Mütze** / Spion: **Schal** (mittel) · Hinweise: Winter, warm, Wolle
- `uc-al-0050` **Handschuhe** / Spion: **Socken** (mittel) · Hinweise: warm, Paar, Wolle
- `uc-al-0051` **Jeans** / Spion: **Jogginghose** (mittel) · Hinweise: Hose, Beine, Kleiderschrank
- `uc-al-0052` **Hemd** / Spion: **Bluse** (schwer) · Hinweise: Knöpfe, Büro, bügeln
- `uc-al-0053` **Pullover** / Spion: **Strickjacke** (schwer) · Hinweise: warm, Wolle, Herbst
- `uc-al-0054` **T-Shirt** / Spion: **Top** (mittel) · Hinweise: Sommer, kurz, Baumwolle
- `uc-al-0055` **Kleid** / Spion: **Rock** (mittel) · Hinweise: Sommer, Stoff, Saum
- `uc-al-0056` **Anzug** / Spion: **Smoking** (schwer) · Hinweise: elegant, Jackett, Hochzeit
- `uc-al-0057` **Krawatte** / Spion: **Fliege** (schwer) · Hinweise: Hemd, Kragen, schick
- `uc-al-0058` **Turnschuhe** / Spion: **Wanderschuhe** (mittel) · Hinweise: Schuhe, Schnürsenkel, laufen
- `uc-al-0059` **Gummistiefel** / Spion: **Matschhose** (mittel) · Hinweise: Regen, Pfütze, Kinder
- `uc-al-0060` **Hausschuhe** / Spion: **Flip-Flops** (mittel) · Hinweise: bequem, reinschlüpfen, flach
- `uc-al-0061` **Brille** / Spion: **Kontaktlinsen** (mittel) · Hinweise: Augen, Optiker, sehen
- `uc-al-0062` **Ring** / Spion: **Armband** (mittel) · Hinweise: Schmuck, Gold, Geschenk
- `uc-al-0063` **Ohrringe** / Spion: **Halskette** (mittel) · Hinweise: Schmuck, Silber, Geschenk
- `uc-al-0064` **Smartwatch** / Spion: **Fitnessarmband** (schwer) · Hinweise: Handgelenk, Schritte, aufladen
- `uc-al-0065` **Geldbeutel** / Spion: **Kreditkarte** (mittel) · Hinweise: bezahlen, Tasche, Geld
- `uc-al-0066` **Münze** / Spion: **Geldschein** (mittel) · Hinweise: Geld, Euro, Portemonnaie
- `uc-al-0067` **Supermarkt** / Spion: **Kiosk** (mittel) · Hinweise: einkaufen, Kasse, Getränke
- `uc-al-0068` **Bäckerei** / Spion: **Metzgerei** (mittel) · Hinweise: Laden, Theke, Verkäuferin
- `uc-al-0069` **Apotheke** / Spion: **Drogerie** (schwer) · Hinweise: Laden, Pflaster, Creme
- `uc-al-0070` **Hausarzt** / Spion: **Zahnarzt** (mittel) · Hinweise: Praxis, Termin, Wartezimmer
- `uc-al-0071` **Post** / Spion: **Bank** (mittel) · Hinweise: Schalter, Filiale, Schlange
- `uc-al-0072` **Bus** / Spion: **Straßenbahn** (mittel) · Hinweise: Haltestelle, Fahrkarte, Stadt
- `uc-al-0073` **Fahrrad** / Spion: **Roller** (mittel) · Hinweise: fahren, Lenker, Klingel
- `uc-al-0074` **Auto** / Spion: **Motorrad** (leicht) · Hinweise: fahren, Führerschein, Tankstelle
- `uc-al-0075` **Taxi** / Spion: **Mietwagen** (schwer) · Hinweise: Auto, Flughafen, bezahlen
- `uc-al-0076` **Zug** / Spion: **U-Bahn** (mittel) · Hinweise: Schienen, Fahrkarte, pendeln
- `uc-al-0077` **Ampel** / Spion: **Zebrastreifen** (mittel) · Hinweise: Straße, Fußgänger, überqueren
- `uc-al-0078` **Parkplatz** / Spion: **Garage** (mittel) · Hinweise: Auto, abstellen, parken
- `uc-al-0079` **Nachbar** / Spion: **Mitbewohner** (mittel) · Hinweise: wohnen, Tür, Party
- `uc-al-0080` **Umzug** / Spion: **Renovierung** (mittel) · Hinweise: Stress, Wohnung, Wochenende
- `uc-al-0081` **Miete** / Spion: **Nebenkosten** (schwer) · Hinweise: Wohnung, monatlich, Überweisung
- `uc-al-0082` **Geburtstag** / Spion: **Hochzeit** (mittel) · Hinweise: Feier, Geschenke, Torte
- `uc-al-0083` **Weihnachten** / Spion: **Ostern** (leicht) · Hinweise: Feiertag, Familie, Geschenke
- `uc-al-0084` **Silvester** / Spion: **Karneval** (mittel) · Hinweise: Party, feiern, Konfetti
- `uc-al-0085` **Wochenende** / Spion: **Urlaub** (mittel) · Hinweise: frei, ausschlafen, Freizeit
- `uc-al-0086` **Montag** / Spion: **Freitag** (leicht) · Hinweise: Wochentag, Arbeit, Büro
- `uc-al-0087` **Frühling** / Spion: **Herbst** (mittel) · Hinweise: Jahreszeit, Wetter, Jacke
- `uc-al-0088` **Kindergarten** / Spion: **Schule** (mittel) · Hinweise: Kinder, lernen, Pause
- `uc-al-0089` **Lehrer** / Spion: **Professor** (mittel) · Hinweise: unterrichten, Prüfung, Wissen
- `uc-al-0090` **Hausaufgaben** / Spion: **Klassenarbeit** (mittel) · Hinweise: Schule, Heft, Mathe
- `uc-al-0091` **Büro** / Spion: **Homeoffice** (schwer) · Hinweise: Arbeit, Schreibtisch, Laptop
- `uc-al-0092` **Chef** / Spion: **Kollege** (mittel) · Hinweise: Arbeit, Büro, Meeting
- `uc-al-0093` **Meeting** / Spion: **Telefonkonferenz** (schwer) · Hinweise: Arbeit, Kalender, langweilig
- `uc-al-0094` **Kantine** / Spion: **Mensa** (schwer) · Hinweise: Tablett, Mittagessen, Schlange
- `uc-al-0095` **Feierabend** / Spion: **Mittagspause** (mittel) · Hinweise: Arbeit, endlich, Kollegen
- `uc-al-0096` **Gehalt** / Spion: **Taschengeld** (mittel) · Hinweise: Geld, monatlich, ausgeben
- `uc-al-0097` **Wäscheständer** / Spion: **Trockner** (schwer) · Hinweise: Wäsche, trocknen, Socken
- `uc-al-0098` **Pflaster** / Spion: **Verband** (schwer) · Hinweise: Wunde, Erste Hilfe, kleben
- `uc-al-0099` **Tablette** / Spion: **Hustensaft** (mittel) · Hinweise: krank, Medizin, einnehmen
- `uc-al-0100` **Schnupfen** / Spion: **Husten** (mittel) · Hinweise: Erkältung, Winter, nervig
- `uc-al-0101` **Babysitter** / Spion: **Tagesmutter** (schwer) · Hinweise: Kinder, aufpassen, bezahlt
- `uc-al-0102` **Bügeleisen** / Spion: **Nähmaschine** (mittel) · Hinweise: Kleidung, Stoff, Hausarbeit
- `uc-al-0103` **Gießkanne** / Spion: **Gartenschlauch** (mittel) · Hinweise: Wasser, Pflanzen, Garten

## Tiere, Natur & Orte (`tiere-natur`, 89 Paare: 6 leicht, 61 mittel, 22 schwer)

**Unsicher:**

- `uc-tn-0089` Laus / Floh: „Haare“ passt bei Flöhen eher zu Tierfell

- `uc-tn-0089` **Laus** / Spion: **Floh** (mittel) · Hinweise: klein, jucken, Plage
- `uc-tn-0001` **Hund** / Spion: **Katze** (leicht) · Hinweise: Haustier, Fell, füttern
- `uc-tn-0002` **Hamster** / Spion: **Meerschweinchen** (mittel) · Hinweise: Käfig, Nagetier, Kinderzimmer
- `uc-tn-0003` **Kaninchen** / Spion: **Hase** (schwer) · Hinweise: Ohren, Karotte, hoppeln
- `uc-tn-0004` **Pferd** / Spion: **Esel** (mittel) · Hinweise: reiten, Stall, Huf
- `uc-tn-0005` **Kuh** / Spion: **Ziege** (mittel) · Hinweise: Milch, Weide, Bauernhof
- `uc-tn-0006` **Schaf** / Spion: **Alpaka** (mittel) · Hinweise: Wolle, Weide, flauschig
- `uc-tn-0007` **Schwein** / Spion: **Nilpferd** (mittel) · Hinweise: dick, Schlamm, rosa
- `uc-tn-0008` **Huhn** / Spion: **Ente** (mittel) · Hinweise: Federn, Eier, Bauernhof
- `uc-tn-0009` **Gans** / Spion: **Schwan** (mittel) · Hinweise: weiß, Teich, langer Hals
- `uc-tn-0010` **Taube** / Spion: **Möwe** (mittel) · Hinweise: Vogel, frech, Futter
- `uc-tn-0011` **Adler** / Spion: **Falke** (schwer) · Hinweise: Greifvogel, Beute, fliegen
- `uc-tn-0012` **Eule** / Spion: **Uhu** (schwer) · Hinweise: Nacht, Vogel, große Augen
- `uc-tn-0013` **Papagei** / Spion: **Wellensittich** (mittel) · Hinweise: bunt, Käfig, sprechen
- `uc-tn-0014` **Spatz** / Spion: **Amsel** (mittel) · Hinweise: Vogel, Garten, klein
- `uc-tn-0015` **Pinguin** / Spion: **Eisbär** (mittel) · Hinweise: kalt, Eis, Zoo
- `uc-tn-0016` **Löwe** / Spion: **Tiger** (leicht) · Hinweise: Raubkatze, Zoo, brüllen
- `uc-tn-0017` **Leopard** / Spion: **Gepard** (schwer) · Hinweise: Flecken, schnell, Savanne
- `uc-tn-0018` **Elefant** / Spion: **Nashorn** (mittel) · Hinweise: groß, Afrika, grau
- `uc-tn-0019` **Giraffe** / Spion: **Zebra** (mittel) · Hinweise: Afrika, Savanne, Muster
- `uc-tn-0020` **Schimpanse** / Spion: **Gorilla** (schwer) · Hinweise: Affe, Dschungel, klettern
- `uc-tn-0021` **Bär** / Spion: **Wolf** (mittel) · Hinweise: Wald, Raubtier, gefährlich
- `uc-tn-0022` **Fuchs** / Spion: **Dachs** (mittel) · Hinweise: Wald, Bau, nachtaktiv
- `uc-tn-0023` **Reh** / Spion: **Hirsch** (schwer) · Hinweise: Wald, braun, Jäger
- `uc-tn-0024` **Igel** / Spion: **Stachelschwein** (mittel) · Hinweise: Stacheln, nachtaktiv, vorsichtig
- `uc-tn-0025` **Eichhörnchen** / Spion: **Streifenhörnchen** (schwer) · Hinweise: Nüsse, Baum, flink
- `uc-tn-0026` **Maus** / Spion: **Ratte** (mittel) · Hinweise: Nagetier, Keller, Schwanz
- `uc-tn-0027` **Frosch** / Spion: **Kröte** (schwer) · Hinweise: Teich, Amphibie, Laich
- `uc-tn-0028` **Schlange** / Spion: **Eidechse** (mittel) · Hinweise: Reptil, Sonne, Schuppen
- `uc-tn-0029` **Krokodil** / Spion: **Alligator** (schwer) · Hinweise: Reptil, Zähne, Fluss
- `uc-tn-0030` **Schildkröte** / Spion: **Schnecke** (mittel) · Hinweise: langsam, Garten, zurückziehen
- `uc-tn-0031` **Hai** / Spion: **Delfin** (mittel) · Hinweise: Meer, Flosse, schwimmen
- `uc-tn-0032` **Wal** / Spion: **Robbe** (mittel) · Hinweise: Meer, Säugetier, kalt
- `uc-tn-0033` **Qualle** / Spion: **Seestern** (mittel) · Hinweise: Meer, Strand, Aquarium
- `uc-tn-0034` **Krabbe** / Spion: **Hummer** (schwer) · Hinweise: Scheren, Meer, rot
- `uc-tn-0035` **Biene** / Spion: **Wespe** (mittel) · Hinweise: summen, stechen, gelb-schwarz
- `uc-tn-0036` **Ameise** / Spion: **Termite** (schwer) · Hinweise: Insekt, Staat, Hügel
- `uc-tn-0037` **Schmetterling** / Spion: **Libelle** (mittel) · Hinweise: Insekt, Flügel, Sommer
- `uc-tn-0038` **Marienkäfer** / Spion: **Glühwürmchen** (mittel) · Hinweise: Insekt, klein, Sommer
- `uc-tn-0039` **Spinne** / Spion: **Zecke** (mittel) · Hinweise: acht Beine, eklig, klein
- `uc-tn-0040` **Mücke** / Spion: **Motte** (mittel) · Hinweise: nervig, Insekt, Licht
- `uc-tn-0041` **Regenwurm** / Spion: **Raupe** (mittel) · Hinweise: kriechen, Garten, Vogelfutter
- `uc-tn-0042` **Goldfisch** / Spion: **Guppy** (schwer) · Hinweise: Aquarium, Fisch, Haustier
- `uc-tn-0043` **Forelle** / Spion: **Karpfen** (schwer) · Hinweise: Fisch, Süßwasser, angeln
- `uc-tn-0044` **Baum** / Spion: **Strauch** (mittel) · Hinweise: Pflanze, Blätter, Garten
- `uc-tn-0045` **Eiche** / Spion: **Buche** (schwer) · Hinweise: Baum, Wald, Laub
- `uc-tn-0046` **Tanne** / Spion: **Fichte** (schwer) · Hinweise: Nadeln, Weihnachtsbaum, Wald
- `uc-tn-0047` **Rose** / Spion: **Tulpe** (leicht) · Hinweise: Blume, Strauß, Garten
- `uc-tn-0048` **Sonnenblume** / Spion: **Gänseblümchen** (mittel) · Hinweise: Blume, Sommer, Wiese
- `uc-tn-0049` **Kaktus** / Spion: **Aloe vera** (schwer) · Hinweise: Pflanze, wenig Wasser, Fensterbank
- `uc-tn-0050` **Moos** / Spion: **Gras** (mittel) · Hinweise: grün, Boden, weich
- `uc-tn-0051` **Berg** / Spion: **Hügel** (mittel) · Hinweise: hoch, wandern, Aussicht
- `uc-tn-0052` **See** / Spion: **Teich** (mittel) · Hinweise: Wasser, Enten, Ufer
- `uc-tn-0053` **Fluss** / Spion: **Bach** (mittel) · Hinweise: fließen, Wasser, Brücke
- `uc-tn-0054` **Strand** / Spion: **Sandkasten** (mittel) · Hinweise: Sand, Schaufel, Kinder
- `uc-tn-0055` **Insel** / Spion: **Atoll** (schwer) · Hinweise: Meer, Strand, Palmen
- `uc-tn-0056` **Wald** / Spion: **Dschungel** (mittel) · Hinweise: Bäume, grün, Tiere
- `uc-tn-0057` **Wüste** / Spion: **Steppe** (schwer) · Hinweise: trocken, weit, heiß
- `uc-tn-0058` **Vulkan** / Spion: **Geysir** (mittel) · Hinweise: heiß, Island, ausbrechen
- `uc-tn-0059` **Höhle** / Spion: **Bergwerk** (mittel) · Hinweise: dunkel, unter der Erde, Taschenlampe
- `uc-tn-0060` **Wasserfall** / Spion: **Springbrunnen** (mittel) · Hinweise: Wasser, plätschern, Foto
- `uc-tn-0061` **Gletscher** / Spion: **Eisberg** (mittel) · Hinweise: Eis, kalt, schmelzen
- `uc-tn-0062` **Schnee** / Spion: **Hagel** (mittel) · Hinweise: Wetter, kalt, vom Himmel
- `uc-tn-0063` **Gewitter** / Spion: **Sturm** (mittel) · Hinweise: Wetter, gefährlich, dunkle Wolken
- `uc-tn-0064` **Nebel** / Spion: **Wolke** (mittel) · Hinweise: grau, Luft, Wetter
- `uc-tn-0065` **Regenbogen** / Spion: **Polarlicht** (mittel) · Hinweise: Himmel, bunt, Foto
- `uc-tn-0066` **Sonne** / Spion: **Mond** (leicht) · Hinweise: Himmel, rund, Licht
- `uc-tn-0067` **Stern** / Spion: **Planet** (mittel) · Hinweise: Himmel, Nacht, Teleskop
- `uc-tn-0068` **Mars** / Spion: **Jupiter** (mittel) · Hinweise: Planet, Sonnensystem, Weltraum
- `uc-tn-0069` **Komet** / Spion: **Sternschnuppe** (schwer) · Hinweise: Himmel, Schweif, Nacht
- `uc-tn-0070` **Rakete** / Spion: **Flugzeug** (mittel) · Hinweise: fliegen, Start, schnell
- `uc-tn-0071` **Paris** / Spion: **London** (leicht) · Hinweise: Hauptstadt, Europa, Städtereise
- `uc-tn-0072` **Berlin** / Spion: **Hamburg** (mittel) · Hinweise: Großstadt, Deutschland, Nachtleben
- `uc-tn-0073` **München** / Spion: **Wien** (mittel) · Hinweise: Großstadt, Alpen, Altstadt
- `uc-tn-0074` **Köln** / Spion: **Düsseldorf** (schwer) · Hinweise: Rhein, Karneval, NRW
- `uc-tn-0075` **Rom** / Spion: **Athen** (mittel) · Hinweise: Antike, Ruinen, Hauptstadt
- `uc-tn-0076` **Venedig** / Spion: **Amsterdam** (mittel) · Hinweise: Kanäle, Boote, Touristen
- `uc-tn-0077` **New York** / Spion: **Los Angeles** (mittel) · Hinweise: USA, Großstadt, Film
- `uc-tn-0078` **Italien** / Spion: **Spanien** (leicht) · Hinweise: Urlaub, Mittelmeer, Sonne
- `uc-tn-0079` **Schweiz** / Spion: **Österreich** (mittel) · Hinweise: Alpen, Skifahren, Nachbarland
- `uc-tn-0080` **Norwegen** / Spion: **Schweden** (mittel) · Hinweise: Skandinavien, Elche, kalt
- `uc-tn-0081` **Mallorca** / Spion: **Ibiza** (mittel) · Hinweise: Insel, Party, Spanien
- `uc-tn-0082` **Nordsee** / Spion: **Ostsee** (mittel) · Hinweise: Meer, Strand, Deutschland
- `uc-tn-0083` **Alpen** / Spion: **Rocky Mountains** (mittel) · Hinweise: Gebirge, Ski, wandern
- `uc-tn-0084` **Zoo** / Spion: **Bauernhof** (mittel) · Hinweise: Tiere, füttern, Ausflug
- `uc-tn-0085` **Aquarium** / Spion: **Terrarium** (schwer) · Hinweise: Glas, Tiere, Haustier
- `uc-tn-0086` **Kastanie** / Spion: **Eichel** (mittel) · Hinweise: Herbst, Baum, basteln
- `uc-tn-0087` **Efeu** / Spion: **Weinrebe** (schwer) · Hinweise: Ranke, Wand, grün
- `uc-tn-0088` **Pilz** / Spion: **Schimmel** (mittel) · Hinweise: wächst, feucht, Sporen

## Freizeit, Sport & Kultur (`freizeit`, 85 Paare: 4 leicht, 59 mittel, 22 schwer)

**Unsicher:**

- `uc-fz-0020` Monopoly / Mensch ärgere dich nicht: Markenname bei Monopoly
- `uc-fz-0022` Puzzle / Lego: Markenname Lego
- `uc-fz-0023` Domino / Jenga: Markenname Jenga
- `uc-fz-0068` Tatort / Polizeiruf 110: Sehr deutsch und senderbezogen
- `uc-fz-0077` PlayStation / Xbox: Markennamen.
- `uc-fz-0079` Instagram / TikTok: Markennamen.
- `uc-fz-0080` WhatsApp / Telegram: Markennamen.
- `uc-fz-0083` Surfen / Segeln: „Brett“ passt zum Segeln nur beim Windsurfen

- `uc-fz-0020` **Monopoly** / Spion: **Mensch ärgere dich nicht** (mittel) · Hinweise: Brettspiel, Würfel, Familie
- `uc-fz-0022` **Puzzle** / Spion: **Lego** (mittel) · Hinweise: Teile, zusammensetzen, Kinder
- `uc-fz-0023` **Domino** / Spion: **Jenga** (mittel) · Hinweise: Steine, umfallen, Holz
- `uc-fz-0068` **Tatort** / Spion: **Polizeiruf 110** (schwer) · Hinweise: Krimi, Sonntag, ARD
- `uc-fz-0077` **PlayStation** / Spion: **Xbox** (schwer) · Hinweise: Konsole, Controller, zocken
- `uc-fz-0079` **Instagram** / Spion: **TikTok** (mittel) · Hinweise: App, Videos, Follower
- `uc-fz-0080` **WhatsApp** / Spion: **Telegram** (schwer) · Hinweise: Messenger, Chat, Gruppen
- `uc-fz-0083` **Surfen** / Spion: **Segeln** (mittel) · Hinweise: Wind, Meer, Welle
- `uc-fz-0001` **Fußball** / Spion: **Handball** (leicht) · Hinweise: Tor, Ball, Mannschaft
- `uc-fz-0002` **Basketball** / Spion: **Volleyball** (mittel) · Hinweise: Ball, Netz, Halle
- `uc-fz-0003` **Tennis** / Spion: **Badminton** (mittel) · Hinweise: Schläger, Netz, Aufschlag
- `uc-fz-0004` **Tischtennis** / Spion: **Billard** (mittel) · Hinweise: Tisch, Bälle, Hobbykeller
- `uc-fz-0005` **Golf** / Spion: **Krocket** (mittel) · Hinweise: Schläger, Ball, Rasen
- `uc-fz-0006` **Schwimmen** / Spion: **Tauchen** (mittel) · Hinweise: Wasser, Brille, Urlaub
- `uc-fz-0007` **Joggen** / Spion: **Walken** (schwer) · Hinweise: laufen, Park, Sportschuhe
- `uc-fz-0008` **Radfahren** / Spion: **Wandern** (mittel) · Hinweise: draußen, Tour, Wochenende
- `uc-fz-0009` **Skifahren** / Spion: **Snowboarden** (schwer) · Hinweise: Piste, Schnee, Lift
- `uc-fz-0010` **Schlittschuhlaufen** / Spion: **Rollschuhlaufen** (mittel) · Hinweise: gleiten, Halle, Pirouette
- `uc-fz-0011` **Yoga** / Spion: **Pilates** (schwer) · Hinweise: Matte, dehnen, Kurs
- `uc-fz-0012` **Fitnessstudio** / Spion: **Schwimmbad** (mittel) · Hinweise: Sport, Umkleide, Dusche
- `uc-fz-0013` **Boxen** / Spion: **Karate** (mittel) · Hinweise: Kampfsport, Training, Gürtel
- `uc-fz-0014` **Marathon** / Spion: **Triathlon** (schwer) · Hinweise: Ausdauer, Startnummer, Ziel
- `uc-fz-0015` **Olympische Spiele** / Spion: **Weltmeisterschaft** (mittel) · Hinweise: Medaille, alle vier Jahre, Wettkampf
- `uc-fz-0016` **Schiedsrichter** / Spion: **Trainer** (mittel) · Hinweise: Fußball, Spielfeld, Anweisungen
- `uc-fz-0017` **Torwart** / Spion: **Verteidiger** (mittel) · Hinweise: Fußball, hinten, Abwehr
- `uc-fz-0018` **Bundesliga** / Spion: **Champions League** (mittel) · Hinweise: Fußball, Fernsehen, Tabelle
- `uc-fz-0019` **Schach** / Spion: **Dame** (mittel) · Hinweise: Brettspiel, schwarz-weiß, Strategie
- `uc-fz-0021` **Skat** / Spion: **Poker** (mittel) · Hinweise: Karten, Geld, Runde
- `uc-fz-0024` **Kino** / Spion: **Theater** (leicht) · Hinweise: Vorstellung, Sitz, Tickets
- `uc-fz-0025` **Konzert** / Spion: **Festival** (mittel) · Hinweise: Musik, Bühne, Tickets
- `uc-fz-0026` **Oper** / Spion: **Musical** (mittel) · Hinweise: Bühne, Gesang, Orchester
- `uc-fz-0027` **Museum** / Spion: **Galerie** (schwer) · Hinweise: Kunst, Ausstellung, ruhig
- `uc-fz-0028` **Zirkus** / Spion: **Varieté** (schwer) · Hinweise: Artisten, Show, Zauberer
- `uc-fz-0029` **Freizeitpark** / Spion: **Jahrmarkt** (mittel) · Hinweise: Achterbahn, Zuckerwatte, Spaß
- `uc-fz-0030` **Achterbahn** / Spion: **Riesenrad** (mittel) · Hinweise: Fahrgeschäft, hoch, Kirmes
- `uc-fz-0031` **Kartfahren** / Spion: **Autoscooter** (mittel) · Hinweise: fahren, kleine Autos, Spaß
- `uc-fz-0032` **Bowling** / Spion: **Kegeln** (schwer) · Hinweise: Kugel, Bahn, Verein
- `uc-fz-0033` **Darts** / Spion: **Bogenschießen** (mittel) · Hinweise: Zielscheibe, treffen, Pfeil
- `uc-fz-0034` **Angeln** / Spion: **Jagen** (mittel) · Hinweise: draußen, Geduld, Beute
- `uc-fz-0035` **Camping** / Spion: **Glamping** (schwer) · Hinweise: Zelt, Natur, Urlaub
- `uc-fz-0036` **Zelt** / Spion: **Wohnwagen** (mittel) · Hinweise: Campingplatz, schlafen, Urlaub
- `uc-fz-0037` **Strandurlaub** / Spion: **Kreuzfahrt** (mittel) · Hinweise: Meer, Sonne, Urlaub
- `uc-fz-0038` **Hotel** / Spion: **Jugendherberge** (mittel) · Hinweise: übernachten, Zimmer, Frühstück
- `uc-fz-0039` **Hubschrauber** / Spion: **Zeppelin** (mittel) · Hinweise: fliegen, Luft, Rundflug
- `uc-fz-0040` **Segelboot** / Spion: **Ruderboot** (mittel) · Hinweise: Wasser, See, Ausflug
- `uc-fz-0041` **Fotografieren** / Spion: **Malen** (mittel) · Hinweise: Bild, Hobby, Motiv
- `uc-fz-0042` **Gitarre** / Spion: **Geige** (mittel) · Hinweise: Saiten, Instrument, stimmen
- `uc-fz-0043` **Klavier** / Spion: **Keyboard** (schwer) · Hinweise: Tasten, Instrument, üben
- `uc-fz-0044` **Schlagzeug** / Spion: **Trommel** (schwer) · Hinweise: laut, Rhythmus, Stöcke
- `uc-fz-0045` **Trompete** / Spion: **Saxofon** (mittel) · Hinweise: Blasinstrument, Jazz, laut
- `uc-fz-0046` **Flöte** / Spion: **Mundharmonika** (mittel) · Hinweise: Instrument, Mund, klein
- `uc-fz-0047` **Rockmusik** / Spion: **Heavy Metal** (schwer) · Hinweise: laut, Gitarre, Konzert
- `uc-fz-0048` **Hip-Hop** / Spion: **Techno** (mittel) · Hinweise: Musik, tanzen, Club
- `uc-fz-0049` **Karaoke** / Spion: **Chor** (mittel) · Hinweise: singen, Lieder, Text
- `uc-fz-0050` **Tanzen** / Spion: **Ballett** (mittel) · Hinweise: Musik, Bewegung, Kurs
- `uc-fz-0051` **Disco** / Spion: **Kneipe** (mittel) · Hinweise: Abend, Getränke, Freunde
- `uc-fz-0052` **Buch** / Spion: **E-Reader** (mittel) · Hinweise: lesen, Seiten, Roman
- `uc-fz-0053` **Zeitung** / Spion: **Zeitschrift** (schwer) · Hinweise: lesen, Kiosk, Artikel
- `uc-fz-0054` **Comic** / Spion: **Manga** (schwer) · Hinweise: Zeichnungen, Sprechblasen, lesen
- `uc-fz-0055` **Märchen** / Spion: **Sage** (schwer) · Hinweise: Geschichte, früher, erzählen
- `uc-fz-0056` **Harry Potter** / Spion: **Herr der Ringe** (mittel) · Hinweise: Fantasy, Buchreihe, Verfilmung
- `uc-fz-0057` **Star Wars** / Spion: **Star Trek** (schwer) · Hinweise: Weltraum, Science-Fiction, Fans
- `uc-fz-0058` **Batman** / Spion: **Superman** (mittel) · Hinweise: Superheld, Comic, Umhang
- `uc-fz-0059` **Spider-Man** / Spion: **Iron Man** (mittel) · Hinweise: Superheld, Marvel, Anzug
- `uc-fz-0060` **Micky Maus** / Spion: **Donald Duck** (mittel) · Hinweise: Disney, Comic, Handschuhe
- `uc-fz-0061` **Schneewittchen** / Spion: **Aschenputtel** (mittel) · Hinweise: Märchen, Prinzessin, Stiefmutter
- `uc-fz-0062` **Rotkäppchen** / Spion: **Hänsel und Gretel** (mittel) · Hinweise: Märchen, Wald, Grimm
- `uc-fz-0063` **Asterix** / Spion: **Obelix** (schwer) · Hinweise: Gallier, Comic, Römer
- `uc-fz-0064` **Die Simpsons** / Spion: **Family Guy** (schwer) · Hinweise: Zeichentrick, Familie, Serie
- `uc-fz-0065` **Serie** / Spion: **Film** (leicht) · Hinweise: schauen, Fernsehen, Schauspieler
- `uc-fz-0066` **Talkshow** / Spion: **Quizshow** (mittel) · Hinweise: Fernsehen, Moderator, Studio
- `uc-fz-0067` **Nachrichten** / Spion: **Wetterbericht** (mittel) · Hinweise: Fernsehen, abends, Sprecher
- `uc-fz-0069` **Weihnachtsmarkt** / Spion: **Flohmarkt** (mittel) · Hinweise: Stände, bummeln, draußen
- `uc-fz-0070` **Picknick** / Spion: **Grillen** (mittel) · Hinweise: draußen, Essen, Sommer
- `uc-fz-0071` **Spieleabend** / Spion: **Kneipenquiz** (mittel) · Hinweise: Freunde, gewinnen, Abend
- `uc-fz-0072` **Escape Room** / Spion: **Geisterbahn** (mittel) · Hinweise: Spannung, dunkel, Eintritt
- `uc-fz-0073` **Verstecken** / Spion: **Fangen** (leicht) · Hinweise: Kinderspiel, draußen, Pausenhof
- `uc-fz-0074` **Schaukel** / Spion: **Rutsche** (mittel) · Hinweise: Spielplatz, Kinder, Spaß
- `uc-fz-0075` **Trampolin** / Spion: **Hüpfburg** (mittel) · Hinweise: springen, Kinder, Party
- `uc-fz-0076` **Videospiel** / Spion: **Brettspiel** (mittel) · Hinweise: spielen, Abend, gewinnen
- `uc-fz-0078` **Tetris** / Spion: **Pac-Man** (mittel) · Hinweise: Videospiel, Klassiker, Arcade
- `uc-fz-0081` **Selfie** / Spion: **Gruppenfoto** (mittel) · Hinweise: Foto, Handy, lächeln
- `uc-fz-0082` **Kanu** / Spion: **Kajak** (schwer) · Hinweise: Paddel, Fluss, Boot
- `uc-fz-0084` **Sauna** / Spion: **Dampfbad** (schwer) · Hinweise: heiß, schwitzen, Wellness
- `uc-fz-0085` **Kreuzworträtsel** / Spion: **Sudoku** (mittel) · Hinweise: Rätsel, Zeitung, Kästchen

## Knifflig: feine Unterschiede (`knifflig`, 80 Paare: 1 leicht, 48 mittel, 31 schwer)

**Unsicher:** keine

- `uc-kn-0001` **Polizist** / Spion: **Detektiv** (mittel) · Hinweise: ermitteln, Verbrecher, Fall
- `uc-kn-0002` **Feuerwehrmann** / Spion: **Rettungssanitäter** (mittel) · Hinweise: Notfall, Blaulicht, helfen
- `uc-kn-0003` **Pilot** / Spion: **Flugbegleiter** (mittel) · Hinweise: Flugzeug, Uniform, Reisen
- `uc-kn-0004` **Koch** / Spion: **Bäcker** (mittel) · Hinweise: Küche, Schürze, Ofen
- `uc-kn-0005` **Friseur** / Spion: **Kosmetiker** (schwer) · Hinweise: Salon, Termin, Schönheit
- `uc-kn-0006` **Erzieher** / Spion: **Grundschullehrer** (schwer) · Hinweise: Kinder, basteln, Geduld
- `uc-kn-0007` **Anwalt** / Spion: **Richter** (mittel) · Hinweise: Gericht, Robe, Gesetz
- `uc-kn-0008` **Journalist** / Spion: **Blogger** (mittel) · Hinweise: schreiben, Artikel, Internet
- `uc-kn-0009` **Architekt** / Spion: **Bauingenieur** (schwer) · Hinweise: Pläne, Gebäude, Baustelle
- `uc-kn-0010` **Tierarzt** / Spion: **Tierpfleger** (mittel) · Hinweise: Tiere, Zoo, kümmern
- `uc-kn-0011` **Gärtner** / Spion: **Landwirt** (mittel) · Hinweise: Pflanzen, Erde, draußen
- `uc-kn-0012` **Maler** / Spion: **Bildhauer** (mittel) · Hinweise: Künstler, Atelier, Kunstwerk
- `uc-kn-0013` **Schauspieler** / Spion: **Sänger** (mittel) · Hinweise: Bühne, berühmt, Auftritt
- `uc-kn-0014` **Zauberer** / Spion: **Clown** (mittel) · Hinweise: Zirkus, Kindergeburtstag, Trick
- `uc-kn-0015` **König** / Spion: **Kaiser** (schwer) · Hinweise: Krone, Thron, herrschen
- `uc-kn-0016` **Prinz** / Spion: **Ritter** (mittel) · Hinweise: Schloss, Pferd, Mittelalter
- `uc-kn-0017` **Hexe** / Spion: **Fee** (mittel) · Hinweise: Märchen, Zauberstab, fliegen
- `uc-kn-0018` **Vampir** / Spion: **Werwolf** (mittel) · Hinweise: Nacht, Gruselfilm, Zähne
- `uc-kn-0019` **Geist** / Spion: **Zombie** (mittel) · Hinweise: Halloween, gruselig, untot
- `uc-kn-0020` **Pirat** / Spion: **Wikinger** (mittel) · Hinweise: Schiff, plündern, Bart
- `uc-kn-0021` **Cowboy** / Spion: **Sheriff** (schwer) · Hinweise: Wilder Westen, Hut, Pferd
- `uc-kn-0022` **Astronaut** / Spion: **Taucher** (mittel) · Hinweise: Anzug, Sauerstoff, schweben
- `uc-kn-0023` **Verlobung** / Spion: **Jahrestag** (mittel) · Hinweise: Paar, feiern, Datum
- `uc-kn-0024` **Abitur** / Spion: **Führerschein** (mittel) · Hinweise: Prüfung, bestanden, Feier
- `uc-kn-0025` **Diät** / Spion: **Fasten** (schwer) · Hinweise: weniger essen, abnehmen, Verzicht
- `uc-kn-0026` **Langeweile** / Spion: **Müdigkeit** (mittel) · Hinweise: Sofa, gähnen, Sonntag
- `uc-kn-0027` **Angst** / Spion: **Nervosität** (mittel) · Hinweise: Herzklopfen, Prüfung, zittern
- `uc-kn-0028` **Liebe** / Spion: **Freundschaft** (mittel) · Hinweise: Herz, Vertrauen, Gefühl
- `uc-kn-0029` **Glück** / Spion: **Zufall** (schwer) · Hinweise: Lotto, Schicksal, unerwartet
- `uc-kn-0030` **Albtraum** / Spion: **Horrorfilm** (mittel) · Hinweise: Angst, gruselig, Schreck
- `uc-kn-0031` **Lüge** / Spion: **Ausrede** (schwer) · Hinweise: Wahrheit, erfinden, ertappt
- `uc-kn-0032` **Geheimnis** / Spion: **Überraschung** (mittel) · Hinweise: verraten, nicht sagen, spannend
- `uc-kn-0033` **Witz** / Spion: **Anekdote** (schwer) · Hinweise: erzählen, lustig, Pointe
- `uc-kn-0034` **Kuss** / Spion: **Umarmung** (mittel) · Hinweise: Zuneigung, Begrüßung, Partner
- `uc-kn-0035` **Streit** / Spion: **Diskussion** (schwer) · Hinweise: Meinung, laut, Argumente
- `uc-kn-0036` **Party** / Spion: **Grillabend** (mittel) · Hinweise: Freunde, Musik, Getränke
- `uc-kn-0037` **Hochhaus** / Spion: **Turm** (mittel) · Hinweise: hoch, Aussicht, Gebäude
- `uc-kn-0038` **Burg** / Spion: **Schloss** (schwer) · Hinweise: Türme, König, Besichtigung
- `uc-kn-0039` **Kirche** / Spion: **Kapelle** (schwer) · Hinweise: Glocke, Hochzeit, Gottesdienst
- `uc-kn-0040` **Brücke** / Spion: **Tunnel** (mittel) · Hinweise: Bauwerk, Straße, Verbindung
- `uc-kn-0041` **Leuchtturm** / Spion: **Windmühle** (mittel) · Hinweise: Turm, Küste, Wahrzeichen
- `uc-kn-0042` **Bahnhof** / Spion: **Flughafen** (leicht) · Hinweise: Reisen, Gepäck, Anzeigetafel
- `uc-kn-0043` **Hafen** / Spion: **Kanal** (mittel) · Hinweise: Schiffe, Wasser, Kai
- `uc-kn-0044` **Tankstelle** / Spion: **Raststätte** (schwer) · Hinweise: Autobahn, Kaffee, Pause
- `uc-kn-0045` **Spielplatz** / Spion: **Schulhof** (mittel) · Hinweise: Kinder, Pause, toben
- `uc-kn-0046` **Thermoskanne** / Spion: **Trinkflasche** (schwer) · Hinweise: unterwegs, Getränk, auslaufsicher
- `uc-kn-0047` **Laterne** / Spion: **Fackel** (mittel) · Hinweise: Licht, tragen, Umzug
- `uc-kn-0048` **Feuerwerk** / Spion: **Wunderkerze** (mittel) · Hinweise: Silvester, Funken, anzünden
- `uc-kn-0049` **Luftballon** / Spion: **Seifenblase** (mittel) · Hinweise: Kindergeburtstag, platzen, schweben
- `uc-kn-0050` **Konfetti** / Spion: **Luftschlangen** (schwer) · Hinweise: Party, bunt, Karneval
- `uc-kn-0051` **Geschenk** / Spion: **Gutschein** (mittel) · Hinweise: Geburtstag, schenken, Freude
- `uc-kn-0052` **Postbote** / Spion: **Paketbote** (schwer) · Hinweise: Zustellung, klingeln, morgens
- `uc-kn-0053` **Briefkasten** / Spion: **Packstation** (schwer) · Hinweise: Post, abholen, Sendung
- `uc-kn-0054` **Wörterbuch** / Spion: **Lexikon** (schwer) · Hinweise: nachschlagen, dick, Bibliothek
- `uc-kn-0055` **Bibliothek** / Spion: **Buchhandlung** (mittel) · Hinweise: Bücher, Regale, stöbern
- `uc-kn-0056` **Sanduhr** / Spion: **Stoppuhr** (mittel) · Hinweise: Zeit, messen, Spiel
- `uc-kn-0057` **Kompass** / Spion: **Landkarte** (mittel) · Hinweise: Orientierung, wandern, Norden
- `uc-kn-0058` **Fernglas** / Spion: **Lupe** (mittel) · Hinweise: vergrößern, schauen, Detail
- `uc-kn-0059` **Mikroskop** / Spion: **Teleskop** (mittel) · Hinweise: vergrößern, Linse, Wissenschaft
- `uc-kn-0060` **Magnet** / Spion: **Klettverschluss** (schwer) · Hinweise: haften, lösen, praktisch
- `uc-kn-0061` **Batterie** / Spion: **Akku** (schwer) · Hinweise: Strom, leer, Fernbedienung
- `uc-kn-0062` **Steckdose** / Spion: **Mehrfachstecker** (mittel) · Hinweise: Strom, Stecker, Schreibtisch
- `uc-kn-0063` **Glühbirne** / Spion: **Taschenlampe** (mittel) · Hinweise: Licht, hell, anschalten
- `uc-kn-0064` **Hammer** / Spion: **Schraubenzieher** (mittel) · Hinweise: Werkzeug, Heimwerker, Kasten
- `uc-kn-0065` **Säge** / Spion: **Axt** (mittel) · Hinweise: Holz, scharf, Werkzeug
- `uc-kn-0066` **Bohrmaschine** / Spion: **Akkuschrauber** (schwer) · Hinweise: Werkzeug, Bohrer, laut
- `uc-kn-0067` **Nagel** / Spion: **Schraube** (schwer) · Hinweise: Holz, Wand, Metall
- `uc-kn-0068` **Leiter** / Spion: **Gerüst** (mittel) · Hinweise: hoch, steigen, Handwerker
- `uc-kn-0069` **Krankenwagen** / Spion: **Feuerwehrauto** (mittel) · Hinweise: Blaulicht, Sirene, Notruf
- `uc-kn-0070` **Müllabfuhr** / Spion: **Straßenreinigung** (mittel) · Hinweise: Stadt, morgens, orange
- `uc-kn-0071` **Überweisung** / Spion: **Lastschrift** (schwer) · Hinweise: Bank, Konto, IBAN
- `uc-kn-0072` **Optimist** / Spion: **Träumer** (schwer) · Hinweise: positiv, Hoffnung, Zukunft
- `uc-kn-0073` **Ehrgeiz** / Spion: **Fleiß** (schwer) · Hinweise: Arbeit, Ziel, Erfolg
- `uc-kn-0074` **Pünktlichkeit** / Spion: **Ordnung** (mittel) · Hinweise: Tugend, deutsch, Kalender
- `uc-kn-0075` **Mut** / Spion: **Leichtsinn** (schwer) · Hinweise: Risiko, wagen, Abenteuer
- `uc-kn-0076` **Neid** / Spion: **Eifersucht** (schwer) · Hinweise: Gefühl, grün, Partner
- `uc-kn-0077` **Heimweh** / Spion: **Fernweh** (schwer) · Hinweise: Sehnsucht, Reisen, Gefühl
- `uc-kn-0078` **Ruhe** / Spion: **Stille** (schwer) · Hinweise: leise, Entspannung, Bibliothek
- `uc-kn-0079` **Erinnerung** / Spion: **Nostalgie** (schwer) · Hinweise: früher, Fotos, Gefühl
- `uc-kn-0080` **Gewohnheit** / Spion: **Ritual** (schwer) · Hinweise: jeden Tag, Morgen, wiederholen
