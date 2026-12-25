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
