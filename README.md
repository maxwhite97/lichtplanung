# Lichtplanung

Lichtplanung im Browser: Grundriss zeichnen oder hochladen, Leuchten platzieren und sofort sehen, wie hell es wird. Alles steckt in einer einzigen HTML-Datei und läuft ohne Installation und ohne Internet.

**Direkt öffnen:** https://maxwhite97.github.io/lichtplanung/

**Offline benutzen:** [Lichtplanung.html](Lichtplanung.html) herunterladen und im Browser öffnen. Pläne und Projekte bleiben in beiden Fällen auf dem eigenen Gerät. Die Versionsnummer steht oben links im Tool.

## Funktionen

- **Grundriss** zeichnen oder als PDF, JPG oder PNG hochladen, Maßstab über ein Referenzmaß oder den Planmaßstab
- **Räume und Wände** mit eigener Raumhöhe und einstellbarer Wandbreite, verbundene Wände bleiben beim Verschieben verbunden
- **Türen, Fenster und Treppen:** Türen zum Öffnen und Schließen, Fenster mit Brüstung oder bodentief, gerade Treppen, L-, U- und Wendeltreppen
- **Leuchten:** Spots, Pendel, Deckenleuchten, Panels, LED-Streifen mit einstellbarer Lichtrichtung, LED-Röhren, Stromschienen, Wand- und Stehleuchten
- **Anordnen:** Leuchten auf einer Achse mit gleichen Abständen ausrichten, ganze Anordnungen duplizieren
- **Gruppen:** Leuchten mit Strg anklicken, gemeinsam benennen, einstellen, schalten und dimmen, alle Gruppen stehen in einer festen Liste
- **Lichtschalter und Dimmer** an der Wand platzieren und Gruppen oder Leuchten zuweisen
- **Blöcke** wie Kücheninsel oder Esstisch mit Höhe: Das Licht wird auf der Oberseite berechnet, Schatten inklusive
- **Ansichten:** Plan, Lichtkegel, Lux, Hell/Dunkel im Vergleich mit Referenzwerten und ein drehbares 3D-Modell mit berechnetem Licht auf Boden, Wänden, Decke, Möbeln und draußen vor den Fenstern, mit W, A, S, D begehbar
- **Startfenster:** bestehendes Projekt öffnen, neues starten oder das Beispielprojekt ausprobieren. Die zuletzt bearbeiteten Projekte sichert der Browser automatisch
- Projektdatei, Bildexport und Stückliste als CSV

## Genauigkeit

Die Berechnung nutzt idealisierte Lichtverteilungen und rechnet Reflexionen vereinfacht. Sie eignet sich zum Planen, ersetzt aber keinen Normnachweis mit Herstellerdaten.

## Entwicklung

Der Quellcode liegt in `src/`. `python build.py` baut daraus `Lichtplanung.html`. Die Versionsnummer steht in `VERSION`, die Änderungen in [CHANGELOG.md](CHANGELOG.md).

## Fremdbestandteile

Zum Lesen von PDF-Dateien ist [PDF.js](https://mozilla.github.io/pdf.js/) 3.11.174 von Mozilla enthalten (Apache-Lizenz 2.0, siehe Hinweise in den Dateien unter `src/vendor/`).
