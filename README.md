# VOLLEY 4 · Fußball (PWA)
Eigenständige Kopie des veröffentlichten VOLLEY 4, Version 4 (Quellcommit 7bedce3395a5f91e183dac4fef19d0ba602ffe01). Das Original wird nicht verändert.

## GitHub Pages
Die statische App liegt in `dist/`. Der Workflow veröffentlicht diesen Ordner. In GitHub unter Settings → Pages → Build and deployment → Source **GitHub Actions** wählen. Dann Workflow starten.

## iPhone
In Safari die veröffentlichte HTTPS-Adresse öffnen und die erste vollständige Ladung bei Internetverbindung abwarten. Teilen → Zum Home-Bildschirm → Hinzufügen. Falls angeboten: Als Web-App öffnen aktivieren. Nach Installation kann die Offline-Kopie bei abgeschlossener Cache-Initialisierung ohne Netz starten. Querformat wird für Matches empfohlen.

Spielstände und Einstellungen verwendet das bestehende Spiel über localStorage (volley-1), pro Web-Origin und Browserprofil. Alte Spielstände der bisherigen ChatGPT-Site werden nicht automatisch übernommen. Löschen der Websitedaten oder iOS-Speicherbereinigung kann lokale Fortschritte entfernen.

## Tests
`node tests.mjs && node version2-tests.mjs && node version3-tests.mjs && node version4-tests.mjs && node pwa-tests.mjs`

Vereinswappen und Quellen sind aus der bisherigen Version übernommen; siehe dist/crests/sources.json. Die jeweiligen Rechte bleiben bei ihren Inhabern.
