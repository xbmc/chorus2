# Översättningar

För att uppdatera språkfilerna behöver du bara känna till lite GIT. Den här sidan bör hjälpa till
med strukturen för språkfiler.

## Var finns språkfilerna?

Språkfilerna lagras på två ställen. `LANG_CODE` är språkets tvåbokstavskod,
till exempel `en`, `sv`, `fr` eller `de`.

### Strängar

`src/lang/_strings/LANG_CODE.po`

* Detta är strängar som används i hela programmet. I allmänhet ska du bara uppdatera `msgstr`.
* Om en sträng saknar `msgstr` kan du kopiera den från `en.po` och översätta den, till exempel i `de.po`.
```
msgctxt ""
msgid "Choose a filter"
msgstr "Välj ett filter"
```

### Sidor

`src/lang/LANG_CODE/PAGE.md`

* Det här är fullständiga sidor som kan åsidosättas med ett annat språk.
* Sidorna är i [markdown](https://en.wikipedia.org/wiki/Markdown).
* Om det inte finns någon *PAGE*.md för ditt språk, kopiera från en-mappen och redigera.
* Skapa bara en *PAGE*.md för en fullständig översättning

## Lägga till ett nytt språk

**Exempel:** Om ditt nya språk är `franska` skulle det ha en *LANG_KEY* av `fr`.

### Berätta för appen om det

Du måste också tala om för programmet att det ska ha det som ett alternativ. Så du redigerar den här filen:
`/src/js/helpers/translate.js.coffee` och lägg till `fr: "French"` bland språken i `getLanguages`.

### Duplicera mapp-/filstrukturen för en

Kopiera de filer som du vill ersätta med det nya språket:

* **Strängar:** kopiera `/src/lang/_strings/en.po` till `/src/lang/_strings/fr.po`.
* **Sidor:** kopiera de sidor du vill översätta från `/src/lang/en/` till `/src/lang/fr/` och översätt dem.

## Testning

För att testa måste du göra en build, men om du följer den befintliga strukturen bör du inte behöva göra det.

Om **du** vill testa ditt språk i appen med en build kan du göra följande:

1. Se till att `nodejs` och `npm` är installerade.
2. `cd /chorus/mapp`
3. `npm install` (bara första gången)
4. `grunt lang` (bygger om språkfilerna i katalogen `dist/lang`)
5. Uppdatera Chorus.

## Återgång

Om en sträng saknar översättning i `LANG_CODE.po`, eller om motsvarande `LANG_CODE/PAGE.md` saknas,
använder Chorus den engelska texten.

## Skicka in en uppdatering

Det bästa sättet att skicka in en uppdatering är att skapa en ny gren och öppna en
[pull request på GitHub](https://github.com/xbmc/chorus2/pulls).
