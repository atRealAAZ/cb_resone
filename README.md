# Rocco en de Zonnesleutels 2.0

Open **index.html** in een recente desktopversie van Safari of Chrome met WebGL 2. Het hele spel zit in dit bestand. Je hebt geen internetverbinding, server of installatie nodig.

## De Verloren Zonnetempel

Loop op het Zonneplein door een van de drie poorten. Kies zelf in welke volgorde je de werelden bezoekt. Elke sleutel zet een deel van het grote zonnewiel in beweging. Keer na de derde sleutel terug naar het plein om de tempel te wekken.

| Wereld | Munten | Onderweg |
| --- | ---: | --- |
| Palmvallei | 78 | Van de touwbruggen bij de watervallen naar een tempel vol vallen. Sla op de vlucht zodra de vloer begint te scheuren. |
| Vonkfabriek | 78 | Spring van de magneetliften op de buitenbrug en ontwijk de persen. Let op de pijlen van de transportbanden. |
| Maanlichtbaai | 68 | Vaar langs de kade en klim naar het observatorium. De lichtstreepjes tellen af voordat een maanplatform verdwijnt. |

Elke sleutel staat op 239 afstandseenheden van de start. Onderweg passeer je vier vlaggen. Er zijn drie zonnerelicten per wereld. Zoek naar smalle zijpaden en tonnen met turquoise banden.

| Toets | Actie |
| --- | --- |
| WASD of pijltjes | Bewegen |
| Spatie | Springen |
| X of Shift | Draaiaanval, ook tijdens een sprong |
| Esc of P | Pauze, herstart of terug naar het plein |

- Draai tegen een vijand of een sterrenton, of spring erbovenop. Een ton levert drie munten op. De gouden ring onder Rocco helpt bij het landen.
- Na een val hervat je bij de laatste vlag. Ook na het sluiten van het spel kun je via dezelfde poort verder vanaf je opgeslagen vlag. **Opnieuw spelen** wist het tussenpunt van die wereld en laat de records staan.
- Op het plein toont het pauzemenu je beste muntenscore, de verzamelde relicten en een ster voor een foutloze ronde. Op het overwinningsscherm zie je je beste tijd.
- Voortgang wordt lokaal in je browser bewaard als die dat toestaat. Bij lokale HTML-bestanden kan de opslag verschillen per browser, profiel en bestandslocatie. Bewaar het bestand op dezelfde plek.

## Voor ontwikkelaars

De broncode staat in `src/`. Vanuit de map met `package.json` kun je met Node.js 22 of 24 de zelfstandige HTML opnieuw maken.

```sh
npm ci
npm test
```

`npm run build` maakt alleen de HTML. `npm test` bouwt de game en test met een bestaande Chromium-browser. De standaardlocatie is `/usr/bin/chromium`. Zet eventueel de omgevingsvariabele `CHROMIUM` op het volledige pad naar de browser.

De browsertest controleert de offline start en het pauzemenu. Een tweede build in het geheugen gebruikt een vaste simulatieklok en toetsenbordinvoer om de drie routes van poort tot sleutel te spelen. Losse tests starten naast de optionele paden en controleren de sprongen naar de relicten en terug. Ook het hervatten, herstarten en opslaan van records wordt getest.

De modellen, levels, animaties en effecten worden in JavaScript opgebouwd. Three.js en de lettertypen Lilita One en Nunito zijn samen met hun licentieteksten in het HTML-bestand opgenomen.
