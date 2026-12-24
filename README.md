# Rocco en de Zonnesleutels

Open **index.html** in een recente desktopbrowser met WebGL 2. Het hele spel zit in dit bestand. Je hebt geen internetverbinding, server of installatie nodig.

Loop vanaf het Zonneplein door een van de twee poorten. Haal de sleutel aan het einde van elk parcours. Je kunt beide levels meteen spelen en zo vaak herhalen als je wilt.

| Toets | Actie |
| --- | --- |
| WASD of pijltjes | Bewegen |
| Spatie | Springen |
| X of Shift | Draaiaanval, ook tijdens een sprong |
| Esc of P | Pauze, herstart of terug naar het plein |

- **Palmvallei** heeft 27 munten. Spring over de stekels op de touwbrug en land midden op het bewegende vlot.
- **Vonkfabriek** heeft 29 munten. Let op de oplichtende roosters en zoek een opening langs de zaagbladen.
- Draai tegen een vijand of een sterrenton, of spring erbovenop. Een ton levert drie munten op. De vlaggen markeren een checkpoint.
- Het spel bewaart sleutels, muntrecords en foutloze rondes in lokale browseropslag als die beschikbaar is. Bij lokale HTML-bestanden kan de opslag per browser en bestandslocatie verschillen.

## Voor ontwikkelaars

De broncode staat in `src/`. Vanuit deze map met het bestand `package.json` kun je met Node.js 22 of 24 de zelfstandige HTML opnieuw maken.

```sh
npm ci
npm run build
npm test
```

De tests gebruiken een bestaande Chromium-browser. Zet eventueel `CHROMIUM` op het volledige pad naar de browser. De standaardlocatie is `/usr/bin/chromium`. De browsertest controleert het gebundelde bestand zonder externe netwerkverzoeken. Een tweede build in het geheugen gebruikt een vaste simulatieklok om beide routes via toetsenbordinvoer te spelen.

De modellen, levels, animaties en effecten worden in JavaScript opgebouwd. Three.js en de lettertypen Lilita One en Nunito zijn samen met hun licentieteksten in het HTML-bestand opgenomen.
