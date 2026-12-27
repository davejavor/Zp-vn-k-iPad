# Zpěvník

Zpěvník s akordy pro iPad (i starší, iPadOS 12 a novější).

## Nasazení (GitHub Pages)
1. Settings → Pages → Deploy from a branch → `main`, složka `/ (root)`.
2. Na iPadu: Safari → Sdílet → Přidat na plochu. Písničky nahrávej až v aplikaci spuštěné z plochy.

Při každé další úpravě zvedni číslo verze v `sw.js`, jinak iPad drží starou verzi.
Aktualizace se projeví po zavření a novém otevření aplikace.

## Offline
Po prvním otevření s internetem funguje celá aplikace offline, včetně importu PDF.
Písničky se ukládají jen v iPadu, ne do tohoto repozitáře. Občas je zálohuj tlačítkem „Zálohovat moje písničky“.

## Seznam písniček
- ☆ u písničky = oblíbené, nahoře se přepíná Všechny / Oblíbené / Archiv.
- „Vybrat“ = označit víc písniček a smazat, archivovat nebo přidat do oblíbených (10 s jde akci vrátit).
- Řazení podle názvu, interpreta, naposledy hrané, naposledy přidané nebo vlastní („Upravit pořadí“: šipky nebo tažení za ≡).
- Pedál a tlačítka další / předchozí jdou podle právě zobrazeného seznamu.
- Záloha obsahuje i oblíbené, archiv a pořadí.

## Playlisty
- Na hlavní obrazovce „+ Nový playlist“, v otevřené písničce tlačítko „+ Playlist“.
- V playlistu jde měnit pořadí (▲ ▼) a odebírat písničky (✕). Otevřená písnička se odškrtne ✓, „Vynulovat zahrané“ odškrtnutí smaže.
- Písnička otevřená z playlistu jde pedálem i tlačítky dál po playlistu. ☰ vrací zpět do playlistu.

## Hmaty
Klepnutí na akord ukáže hmat na kytaru, tlačítko „Hmaty“ ukáže všechny akordy písničky v aktuální tónině.
Hmaty jsou v `chordtools.js` (otevřené akordy + barré tvary E a A). Exotické akordy (11, 13, 7b9…) se zjednoduší a jsou tak označené.

## Import
- PDF (jedno se otevře v editoru ke kontrole), záloha `.json`, ChordPro (`.cho`, `.chopro`, `.chordpro`, `.crd`, `.pro`, `.txt`) a `.zip` s nimi.
- Jeden ChordPro soubor může obsahovat víc písní (`{new_song}` nebo každá s vlastním `{title}`), což je export celého zpěvníku z aplikace Mango.
- České značení (`Ami`, `H7`, `Fis`, B = B♭) se pozná a převede. Stejný název + interpret se při dalším importu přepíše, nezdvojí.
- ZIP se rozbalí přímo v aplikaci, i na starším iPadu.

## Synchronizace iPad ↔ iPhone
Tlačítko „Synchronizace“ na hlavní obrazovce. Na každém zařízení jednou vlož repozitář (`davejavor/Zp-vn-k-iPad`) a token:
github.com → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token,
Repository access: jen tento repozitář, Permissions: Contents = Read and write.

- Data jsou v souboru `data/zpevnik.json` ve větvi `zpevnik-data` (založí se sama), takže synchronizace nespouští nové nasazení Pages z `main`.
- Synchronizuje se při otevření aplikace, 2,5 s po každé změně a každých 5 minut. Bez internetu se změny pošlou později.
- Slučuje se po jednotlivých písničkách, playlistech, hvězdičkách, archivu a transpozicích. Když se stejná věc změní na obou zařízeních, vyhraje to, které se synchronizuje později.
- **Pozor:** veřejný repozitář = data jsou veřejně čitelná (i texty písniček). Token je uložený jen v daném zařízení.

## Zhasínání displeje
Aplikace z plochy umí displej držet zapnutý až od iPadOS 18.4. Na starším iPadu nastav:
Nastavení → Displej a jas → Uzamykání → Nikdy.

## Formát písniček (ChordPro)
    {title: Název}
    {artist: Kapela}
    {key: G}

    Když jsem [G]šel přes [D7]les

    {soc}
    [C]Refrén
    {eoc}

Poznámka: `{c: Mezihra}`. České B piš jako `Bb`, H normálně.

## Knihovny
`vendor/` obsahuje pdf.js 2.16.105 (legacy build, Apache 2.0), záměrně starší kvůli starému Safari.
