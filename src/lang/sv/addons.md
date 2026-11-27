# Stöd för tillägg

Chorus har generellt stöd för tillägg. Eftersom tillägg fungerar på olika sätt är inte all funktionalitet
tillgänglig. På sidan [Tillägg](#addons/all) listas tillägg som är körbara (t.ex. Global sökning) eller tillägg som tillhandahåller
listor med ljud- och videoinnehåll (t.ex. YouTube). Tillägg som tillhandahåller listor kan också nås via [webbläsaren](#browser).

## Sökning efter anpassade tillägg

Chorus har inbyggt stöd för sökning i några populära tillägg. Du kan söka efter innehåll från dessa tillägg
via söksidan. Skriv till exempel "roliga kattvideor" i sökrutan och välj sedan "YouTube" på söksidan för att
visa videor om ämnet från YouTube.

Om du vill söka efter innehåll som tillhandahålls av ett tillägg som inte ingår i Chorus kan du lägga till ett eget
[egen tilläggssökning](#settings/search) som talar om för Chorus hur den ska söka efter innehåll från tillägget.

För att lägga till en egen sökning måste du veta vilken webbadress tillägget använder internt för att ge sökresultaten. Detta
är inte alltid lätt eller självklart att ta reda på och kan innebära att man tittar igenom tilläggskoden eller kodi-loggar för att bestämma
korrekt webbadress att använda. Chorus kommer att ersätta token `[QUERY]` med söktermen.

### Exempel på webbadresser för tilläggssökning

* YouTube: `plugin://plugin.video.youtube/search/?q=[QUERY]`
* SoundCloud: `plugin://plugin.audio.soundcloud/search/query/?q=[QUERY]`
* Radio: `plugin://plugin.audio.radio_de/stations/search/[QUERY]`
* MixCloud: `plugin://plugin.audio.mixcloud/?mode=30&key=cloudcast&offset=0&query=[QUERY]`

### Att bidra

Om du hittar en bra anpassad tilläggssökning som bör ingå i Chorus kan du skicka in en
[pull request](https://github.com/xbmc/chorus2/pulls). Titta på [SoundCloud-modulen](https://github.com/xbmc/chorus2/blob/master/src/js/apps/addon/soundcloud/addon_soundcloud_app.js.coffee)
som ett exempel på kodstrukturen. OBS: Endast tillägg som finns i det officiella arkivet kommer att accepteras.

## Aktivera och inaktivera tillägg

På [inställningssidan](#settings/addons) kan du aktivera och inaktivera tillägg. Tänk på att vissa tillägg
kan påverka andra funktioner om de inaktiveras.

## Kända problem och begränsningar

Några saker som har observerats vid användning av tillägg i Chorus

* Du kan inte hämta innehåll från tillägg.
* Du kan bara spela upp tilläggsinnehåll via Kodi, det kan inte strömmas till webbläsaren.
* Att lägga till ett enda tilläggsmedium i spellistan resulterar ofta i att spellistans post har en konstig titel eller saknar en
  titel helt och hållet. Om du lägger till en tilläggsmapp verkar den fyllas i korrekt. Detta verkar vara ett problem med Kodi API.
* Vissa tillägg fungerar inte alls. Kontakta i så fall tilläggets utvecklare.
