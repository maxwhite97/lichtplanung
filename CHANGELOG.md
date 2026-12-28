# Änderungen

## 1.5.0 (28.12.2026)

- 3D-Ansicht berechnet das direkte Licht auf Wänden, Türlaibungen und Möbelseiten: Lichtkegel, Schatten und nach oben gerichtetes Licht von Wand- und Stehleuchten
- Von den Wänden zurückgeworfenes Licht hellt den Raum dort auf, wo es wirklich auftrifft
- Behoben: Streulicht kommt jetzt in allen Ansichten durch offene Türen und nimmt mit der Entfernung ab. Vorher blieb ein Nebenraum fast bei 0 Lux, und im Raum der Leuchte war der Zuschlag überall gleich

## 1.4.1 (28.12.2026)

- 3D-Ansicht zeigt Dunkelheit realistisch: Helligkeit nach dem Sehempfinden, dazu ein eigenes Umgebungslicht von 5 % (einstellbar)
- Wände und Möbel werden in 3D vom Streulicht erhellt, das sich örtlich verteilt und in unbeleuchteten Bereichen abnimmt

## 1.4.0 (28.12.2026)

- Neue 3D-Ansicht: drehbares Modell mit Wänden, Türen, Blöcken und Leuchten, das berechnete Licht liegt auf Boden und Blöcken
- Leuchten und Schalter lassen sich in 3D anklicken, der Bildexport funktioniert auch dort
- Behoben: Raumhohe Blöcke zeigten einen Luxwert, obwohl sie keine beleuchtete Oberseite haben. Sie zählen auch nicht mehr in Mittelwert und Bewertung

## 1.3.2 (28.12.2026)

- Weichere, breitere Farbübergänge in der Hell/Dunkel-Ansicht

## 1.3.1 (28.12.2026)

- Schalter und Dimmer brauchen weniger Platz: eine Zeile je Dimmer, zwei Schalter nebeneinander

## 1.3.0 (28.12.2026)

- Hell/Dunkel-Ansicht mit neuen Farben: Schwarz ist zu dunkel, Grün passt, Rot ist zu hell
- Eigener Bereich für Schalter und Dimmer zum direkten Drücken
- Gruppen sind eingeklappt und lassen sich einzeln ausklappen

## 1.2.0 (28.12.2026)

- Außerhalb der Wohnung ist es in Lichtkegel, Lux und Hell/Dunkel dunkel
- Gruppenliste rechts oben, immer sichtbar, mit Schalter und Dimmer je Gruppe
- Beim Überfahren einer Gruppe leuchten ihre Leuchten im Plan auf

## 1.1.0 (28.12.2026)

- Leuchten gruppieren, benennen und gemeinsam einstellen
- Leuchten und Gruppen ein- und ausschalten, Gruppen dimmen
- Lichtschalter und Dimmer zum Platzieren an der Wand
- Blöcke mit Höhe (Kücheninsel, Tische, Schrank) mit Licht auf der Oberseite und Schattenwurf
- Neue Ansicht Hell/Dunkel mit einstellbaren Referenzwerten
- Lux-Ansicht wahlweise mit fließenden Farbverläufen
- Umriss am Boden auch für LED-Streifen
- Wandbreite einstellbar, verbundene Wände gehen beim Verschieben mit
- Reflexionen wirken auch ohne gezeichnete Räume, die Innenfläche wird aus den Wänden erkannt
- Versionsnummer im Tool und in Projektdateien

## 1.0.0 (28.12.2026)

- Erste Version
