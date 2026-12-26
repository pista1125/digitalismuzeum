# Digitális Időutazás

Mozsgói iskolások digitális múzeuma. Téma: Egyiptom és a piramisok.

## Megnyitás a saját gépen

1. Nyisd meg a mappát VS Code-ban.
2. Telepítsd a **Live Server** bővítményt (egyszer kell).
3. Jobb gomb az `index.html` fájlon, majd **Open with Live Server**.

Dupla kattintással nem működik: a böngésző így nem engedi betölteni a tárgyak adatait.

## Új tárgy felvétele

1. Másold le a `targyak/_sablon` mappát, és nevezd át. Csak ékezet nélküli kisbetű, szám és kötőjel lehet benne, például `szkarabeusz`.
2. Töltsd ki benne az `adatok.json` fájlt.
3. Írd be a mappa nevét a `targyak/lista.json` fájlba. A kezdőlap ebben a sorrendben mutatja a tárgyakat.

A tárgy saját címe: `targy.html?id=szkarabeusz`. Erre mutasson a QR-kód. Kiállítás után már ne nevezd át a mappát, mert a kinyomtatott QR-kód nem fog működni.

## Az adatok.json mezői

| Mező | Mit írj bele? |
|---|---|
| `terem` | `epitok`, `tulvilag`, `feliratok` vagy `elocsarnok` |
| `allapot` | `minta`, `keszul` vagy `kesz` |
| `modell` | A 3D-modell fájlneve, például `modell.glb`. Üresen hagyva helykitöltő jelenik meg. |
| `kamera` | Honnan nézzük a modellt. Az alapérték maradhat. |
| `meretek` | A valódi magasság és szélesség **méterben**, tizedesponttal (`0.293`). A `meretarany` 1:1500 esetén `1500`. |
| `meretek.alak` | `gula`, `obeliszk`, `edeny` vagy `doboz`: ezt rajzolja ki a Méretarány-műhely |
| `biztos`, `feltetelezes` | Mit támaszt alá két forrás, és mit csak sejtünk |
| `ainaplo` | Az AI állítása, az ellenőrzés és a döntés |
| `keszites` | A munka lépései. A `kep` a tárgy mappájába másolt fotó neve. |
| `forrasok` | Cím és `https://` kezdetű link |

Ha hiányzik egy vessző vagy idézőjel, az oldal kiírja, melyik fájlban van a hiba.

## 3D-modell feltöltése

Tinkercadben **Export**: a weboldalra **GLB**, a nyomtatóhoz **STL** kell. A GLB fájlt `modell.glb` néven másold a tárgy mappájába.

## Közzététel előtt

- Tanuló neve, arca és hangja csak írásos szülői hozzájárulással kerülhet fel. A repó nyilvános. Alapesetben elég ennyi: „2. csoport”.
- A Méretarány-műhely a Creality K1 nyomtató 22 cm-es tárgyasztalával számol. Más nyomtatónál a `js/muzeum.js` fájlban írd át a `NYOMTATO_CM` értéket.
- Más fotóját csak akkor használd, ha a licence engedi, és írd oda a forrást.

A `vendor` mappában a Google model-viewer (Apache 2.0), a `betuk` mappában a Bricolage Grotesque és az Atkinson Hyperlegible betűtípus van, a licencekkel együtt.
