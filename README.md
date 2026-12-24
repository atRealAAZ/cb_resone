# Rocco en de Zonnesleutels 3.0

Pak de ZIP uit en open **index.html** in een recente desktopversie van Safari of Chrome met WebGL 2. Het hele spel, inclusief muziek, effecten en lettertypen, zit in dit ene bestand. Je kunt offline spelen zonder installatie of server. Druk op een toets of klik om het geluid te starten.

## Op pad

Loop op het Zonneplein naar de poort van je keuze. Je kunt alle vijf werelden in je eigen volgorde spelen. Elke sleutel activeert een deel van het zonnewiel. **Stormtoppen en Het Eclipspaleis** openen samen de verzegelde poort van Keizer Aurax. Ook na zijn nederlaag kun je terug om ontbrekende schatten en sterren te halen.

| Wereld | Afstand tot sleutel | Munten | Onderweg |
| --- | ---: | ---: | --- |
| Palmvallei | 239 | 78 | Van de watervallen naar een tempel vol vallen. Trek een sprintje zodra de galerij instort. |
| Vonkfabriek | 239 | 78 | Spring van de magneetliften op de buitenbrug en ontwijk de persen. Let op de pijlen van de transportbanden. |
| Maanlichtbaai | 239 | 68 | Vaar langs de kade en klim naar het observatorium. De lichtstreepjes tellen af voordat een maanplatform verdwijnt. |
| Stormtoppen | 263 | 69 | Gebruik de beweging van de luchtschepen. Wacht tot de wieken voorbij zijn en ontwijk de bliksemcirkels. |
| Het Eclipspaleis | 271 | 68 | Zon en maan wisselen elke 4,1 seconden. De gemarkeerde randen tonen waar de vloer terugkomt. De mechanismen staan elke zes seconden even stil. |

| Toets | Actie |
| --- | --- |
| WASD of pijltjes | Bewegen |
| Spatie | Springen |
| X of Shift | Draaiaanval, ook tijdens een sprong |
| M of muzieknoot | Muziek aan of uit |
| Esc of P | Pauze, volume, herstart of terug naar het plein |
| Spatie of Enter | Een eerder vertoonde doodsanimatie overslaan |

- Eén treffer is fataal. Je hebt onbeperkt nieuwe pogingen. Elke wereld heeft vier vlaggen. Na een val ga je verder vanaf de laatste vlag. Voor een foutloze ronde verdien je een gouden ster.
- Spring op een vijand of draai tegen hem aan. Een ton levert drie munten op. De gouden ring onder Rocco helpt bij het landen.
- Zoek drie zonnerelicten per wereld op smalle zijpaden en in tonnen met turquoise banden. Pak daarna de sleutel om je vondsten aan je record toe te voegen.
- Ontwijk Aurax’ stormloop en draai tegen hem aan zodra hij duizelig is. Kaats in de tweede fase de blauwe kernen terug. Klim bij de totale eclips naar de kroon. Elke nieuwe fase is een checkpoint. Via **Gevecht herstarten** begin je weer bij fase één.
- Het pauzemenu op het plein toont je tijden, munten, relicten en sterren. In een wereld wist **Opnieuw spelen** alleen de lopende poging van die wereld. Voor muziek en effecten zijn er aparte volumeregelaars.

Het spel gebruikt de bestaande opslag voor sleutels en records. Open de game steeds met hetzelfde browserprofiel en op dezelfde bestandslocatie. Hoe een browser lokale opslag bij een HTML-bestand behandelt kan verschillen. Als de browser die opslag blokkeert, blijft de voortgang alleen binnen de sessie beschikbaar.

## Muziek en geluid

De game speelt historische werken uit het publieke domein met Web Audio. De uitvoeringen krijgen per gebied een eigen klank, van korte houten aanslagen tot langere koperklanken. Bij achtervolgingen, de troonzaal en de totale eclips stijgt het tempo. Na een doodsanimatie gaat het stuk verder waar het gebleven was. Voor de geluidseffecten en de omgeving gebruikt het spel een apart kanaal met gefilterde ruis.

De onderstaande uitgaven zijn beschikbaar via de [CC0-transcripties van het Mutopia Project](https://github.com/MutopiaProject/MutopiaProject/tree/d3de81b29086be3399c10c38981746f092b582c2/ftp). De speelduur is afgerond bij het normale speltempo.

| Gebied | Componist en werk | Bron van de partituur | Duur |
| --- | --- | --- | ---: |
| Zonneplein | Scott Joplin, The Easy Winners | Eerste uitgave uit 1901, `JoplinS/winners` | 155 s |
| Palmvallei | Scott Joplin, Pine Apple Rag | Seminary Music Co., 1908, `JoplinS/PineappleRag` | 148 s |
| Vonkfabriek | Scott Joplin, Search-Light Rag | Eerste uitgave uit 1907, `JoplinS/search` | 141 s |
| Maanlichtbaai | Scott Joplin, Solace | Manuscript uit 1909, `JoplinS/solace/solace-lys` | 193 s |
| Stormtoppen | Scott Joplin, The Entertainer | Eerste uitgave uit 1902, `JoplinS/entertainer` | 148 s |
| Het Eclipspaleis | Johann Sebastian Bach, Preludium in c, BWV 847 | Breitkopf & Härtel, 1866, `BachJS/BWV847/bwv847a` | 91 s |
| Keizer Aurax | Ludwig van Beethoven, Sonate Pathétique, deel III | Berners, A. Winterberger, 1908, `BeethovenLv/O13/pathetique-3` | 209 s |

De overwinning gebruikt het slot van *The Easy Winners*. Bij een val klinkt het slot van Bachs preludium. De uitvoergegevens staan in `src/editions.json`, met per werk de titel, het tempo, de lengte in eenheden van 1/96 kwartnoot en de gespeelde noten uit de partituur. Er zijn geen externe opnamen of netwerkverzoeken nodig.

## Ontwikkeling en tests

De broncode staat in `src/`. Gebruik Node.js 22 of 24 vanuit de map met `package.json`.

```sh
npm ci
npm test
```

`npm run build` maakt alleen de zelfstandige HTML. `npm test` bouwt de game en gebruikt een bestaande Chromium-browser. De standaardlocatie is `/usr/bin/chromium`. Zet eventueel de omgevingsvariabele `CHROMIUM` op het volledige pad naar de browser.

De browsertest levert de exacte HTML op een geïsoleerd testadres met netwerkverkeer uitgeschakeld. Hij meet het audiosignaal en controleert het pauzemenu en het bewaren van instellingen. Een tweede build in het geheugen gebruikt een vaste simulatieklok. De vijf routes vanaf het plein en het volledige gevecht doorlopen de gewone toetsenbordhandlers. Aparte tests controleren de vijftien zijpaden vanaf aangrenzende platforms, alle respawnpunten, de tien doodsanimaties, de fasewisselingen, de eindscène, het opslaan en het vrijgeven van WebGL-middelen bij wereldwissels. De testbesturing zit alleen in `test.mjs`.

De modellen en animaties worden in JavaScript opgebouwd. Three.js en de lettertypen Lilita One en Nunito zijn samen met hun licentieteksten in het HTML-bestand opgenomen.
