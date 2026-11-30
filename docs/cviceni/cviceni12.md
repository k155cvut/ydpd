---
icon: custom/vc-numeric-12-box
title: Pokročilejší vizualizace na webu
---

# Virtuální prohlídky z&nbsp;panoramatických snímků

Navážeme na minulé cvičení a&nbsp;vytvoříme **virtuální prohlídku** Frymburku složenou ze tří sférických panoramat. Prohlídka bude mít značky s&nbsp;informacemi, šipky pro přechod mezi stanovišti, mapu s&nbsp;polohou a&nbsp;směrem pohledu, kompas a&nbsp;galerii stanovišť. Použijeme knihovnu [Photo Sphere Viewer](https://photo-sphere-viewer.js.org/) postavenou na Three.js.

## Co bude potřeba?

- **Visual Studio Code** s&nbsp;rozšířením **Live Server** (stránku opět spouštíme přes lokální server, viz [minulé cvičení](cviceni11.md))
- **podklady** – tři panoramata, jejich náhledy, mapa a&nbsp;obrázek kostela:

[podklady_cviceni12.zip](../assets/cviceni12/podklady_cviceni12.zip){ .md-button .md-button--primary } [hotové kroky 1–6](../assets/cviceni12/prohlidka_kroky.zip){ .md-button }


## Sférická panoramata

**Sférické panorama** zachycuje celé okolí stanoviště – 360° vodorovně a&nbsp;180° svisle. Nejčastěji se ukládá v&nbsp;**ekvidistantní válcové projekci** (*equirectangular*): obrázek má poměr stran **2 : 1**, vodorovná osa odpovídá směru (*yaw*, 0–360°) a&nbsp;svislá výšce nad obzorem (*pitch*, −90° až +90°).

<figure markdown>
![](../assets/cviceni12/projekce.png){ width="800" }
    <figcaption>Ekvidistantní projekce panoramatu: střed obrázku = yaw 0°, horní okraj = zenit, spodní = nadir</figcaption>
</figure>

| Pojem | Význam |
|---|---|
| **yaw** | vodorovný směr pohledu (azimut), v&nbsp;Photo Sphere Viewer 0 = střed panoramatu, kladně doprava |
| **pitch** | svislý úhel nad (+) nebo pod (−) obzorem |
| **zenit / nadir** | bod přímo nad / pod stanovištěm; v&nbsp;nadiru bývá stativ, který se retušuje |
| **cubemap** | jiný způsob uložení: šest čtvercových stěn krychle (rychlejší pro velká panoramata) |

### Jak panorama pořídit

| Způsob | Postup | Poznámka |
|---|---|---|
| **360° kamera** (Insta360, Ricoh Theta…) | jeden snímek, kamera ho sama spojí | nejrychlejší, kvalita podle kamery |
| **mobil** | režim *Panorama* / *Photo Sphere*, nebo aplikace | chyby při spojení, hlavně u&nbsp;blízkých objektů |
| **fotoaparát + panoramatická hlava** | série snímků kolem *bodu bez paralaxy*, spojení v&nbsp;PTGui nebo Hugin | nejvyšší kvalita, nejvíc práce |
| **dron** | režim *Sphere* | pohled z&nbsp;výšky, nadir je zakrytý dronem |
| **render** (nástroj [Panorama z 3D modelu](#panorama-z-vlastniho-3d-modelu), Blender, SketchUp + V-Ray…) | kamera typu panoramatická / equirectangular | návrhy, rekonstrukce historického stavu |

!!! tip "&nbsp;<span>Velikost panoramatu pro web</span>"
    Grafické karty mobilů většinou zvládnou textury do **8192 px**, starší jen do 4096 px. Pro web proto stačí panorama **4096 × 2048 px** ve formátu JPEG (asi 1–3 MB). Větší panoramata se dělí na dlaždice (*tiles*), které knihovna načítá podle přiblížení.

### Knihovny pro panoramata

| Knihovna | Vlastnosti |
|---|---|
| [Photo Sphere Viewer](https://photo-sphere-viewer.js.org/) | moderní (Three.js), pluginy pro značky, virtuální prohlídky, mapu, kompas, galerii, dlaždice, video |
| [Pannellum](https://pannellum.org/) | jednoduchý a&nbsp;malý, prohlídky a&nbsp;hotspoty konfigurované v&nbsp;JSON |
| [Marzipano](https://www.marzipano.net/) | od Googlu, velká dlaždicová panoramata, nástroj *Marzipano Tool* pro přípravu prohlídky |
| [A-Frame](https://aframe.io/) | panorama jako `<a-sky>`, vhodné pro VR brýle |
| Three.js | panorama jako textura uvnitř koule – vše si naprogramujeme sami |

## Struktura projektu

```
prohlidka/
├── index.html
├── style.css
├── script.js
└── assets/
    ├── p1_kostel.jpg      ← panoramata 4096 × 2048 px
    ├── p2_park.jpg
    ├── p3_breh.jpg
    ├── p1_kostel_nahled.jpg   (a další náhledy do galerie)
    ├── mapa.jpg           ← mapa území 640 × 640 px
    └── kostel_letecky.jpg
```

## Úloha – virtuální prohlídka Frymburku

### 1) Zobrazení panoramatu

Photo Sphere Viewer je napsaný jako **ES modul** a&nbsp;potřebuje knihovnu **Three.js**. Odkud se mají knihovny načíst, prohlížeči řekneme pomocí **import map** v&nbsp;hlavičce stránky. Do `<body>` vložíme prázdný `div`, do kterého se panorama vykreslí, a&nbsp;skript připojíme s `type="module"`.

``` html
<!DOCTYPE html>
<html lang="cs">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Virtuální prohlídka Frymburku</title>

    <!-- Styly knihovny Photo Sphere Viewer -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.css">
    <link rel="stylesheet" href="style.css">

    <!-- Import map: odkud se načtou knihovny použité ve skriptu -->
    <script type="importmap">
        {
            "imports": {
            "three": "https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js",
            "@photo-sphere-viewer/core": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.module.js"
            }
        }
    </script>
</head>
<body>

    <header>
        <h1>Virtuální prohlídka Frymburku</h1>
    </header>

    <!-- Kontejner, do kterého se vykreslí panorama -->
    <div id="viewer"></div>

    <script type="module" src="script.js"></script>
</body>
</html>
```

Prohlížeč musí mít nastavenou **výšku**, jinak se nezobrazí:

``` css
body {
    margin: 0;
    font-family: "Segoe UI", Arial, sans-serif;
    background: #1f2a2e;
}

header {
    background: #156570;
    color: white;
    padding: 12px 24px;
    border-left: 12px solid #f0ab00;
}

header h1 {
    margin: 0;
    font-size: 24px;
}

/* Prohlížeč vyplní zbytek okna pod záhlavím */
#viewer {
    width: 100%;
    height: calc(100vh - 54px);
}
```

Ve skriptu vytvoříme prohlížeč – stačí kontejner a&nbsp;cesta k&nbsp;panoramatu:

``` js
import { Viewer } from "@photo-sphere-viewer/core";

// Prohlížeč panoramat: kontejner a cesta k obrázku (ekvidistantní projekce 2 : 1)
const viewer = new Viewer({
    container: "viewer",
    panorama: "assets/p1_kostel.jpg",
});
```

<figure markdown>
![](../assets/cviceni12/krok1.png){ width="700" }
    <figcaption>Panorama v&nbsp;prohlížeči – otáčení myší, přiblížení kolečkem</figcaption>
</figure>

!!! warning "&nbsp;<span>Verze knihoven musí odpovídat</span>"
    Photo Sphere Viewer 5.15.1 vyžaduje Three.js ve verzi **0.185.x**. Při změně verze Photo Sphere Vieweru zkontrolujeme v&nbsp;jeho `package.json` (nebo na [npmjs.com](https://www.npmjs.com/package/@photo-sphere-viewer/core)), kterou verzi Three.js potřebuje, a&nbsp;upravíme import mapu. Všechny pluginy musí mít stejnou verzi jako `core`.

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 1) Zobrazení panoramatu</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Virtuální prohlídka Frymburku</title>

            <!-- Styly knihovny Photo Sphere Viewer -->
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.css">
            <link rel="stylesheet" href="style.css">

            <!-- Import map: odkud se načtou knihovny použité ve skriptu -->
            <script type="importmap">
                {
                    "imports": {
                    "three": "https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js",
                    "@photo-sphere-viewer/core": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.module.js"
                    }
                }
            </script>
        </head>
        <body>

            <header>
                <h1>Virtuální prohlídka Frymburku</h1>
            </header>

            <!-- Kontejner, do kterého se vykreslí panorama -->
            <div id="viewer"></div>

            <script type="module" src="script.js"></script>
        </body>
        </html>
        ```

    === "style.css"

        ``` css
        body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            background: #1f2a2e;
        }

        header {
            background: #156570;
            color: white;
            padding: 12px 24px;
            border-left: 12px solid #f0ab00;
        }

        header h1 {
            margin: 0;
            font-size: 24px;
        }

        /* Prohlížeč vyplní zbytek okna pod záhlavím */
        #viewer {
            width: 100%;
            height: calc(100vh - 54px);
        }
        ```

    === "script.js"

        ``` js
        import { Viewer } from "@photo-sphere-viewer/core";

        // Prohlížeč panoramat: kontejner a cesta k obrázku (ekvidistantní projekce 2 : 1)
        const viewer = new Viewer({
            container: "viewer",
            panorama: "assets/p1_kostel.jpg",
        });
        ```


### 2) Nastavení prohlížeče

Prohlížeči nastavíme popisek (*caption*), výchozí směr a&nbsp;přiblížení, tlačítka v&nbsp;liště (*navbar*) a&nbsp;**české popisky** tlačítek (*lang*).

``` js
import { Viewer } from "@photo-sphere-viewer/core";

// Český popis tlačítek
const cestina = {
    zoom: "Přiblížení",
    zoomOut: "Oddálit",
    zoomIn: "Přiblížit",
    moveUp: "Nahoru",
    moveDown: "Dolů",
    moveLeft: "Doleva",
    moveRight: "Doprava",
    description: "Popis",
    download: "Stáhnout",
    fullscreen: "Celá obrazovka",
    loading: "Načítání…",
    menu: "Nabídka",
    close: "Zavřít",
    twoFingers: "Posouvejte dvěma prsty",
    ctrlZoom: "Přibližujte kolečkem se stisknutým Ctrl",
    loadError: "Panorama se nepodařilo načíst",
};

const viewer = new Viewer({
    container: "viewer",
    panorama: "assets/p1_kostel.jpg",
    caption: "Náměstí před kostelem sv. Bartoloměje",
    defaultYaw: "0deg",        // výchozí směr pohledu (0° = střed panoramatu)
    defaultPitch: "5deg",      // mírně nad obzor
    defaultZoomLvl: 30,        // 0 = nejširší záběr, 100 = největší přiblížení
    navbar: ["zoom", "move", "caption", "fullscreen"],
    lang: cestina,
});
```

| Možnost | Význam |
|---|---|
| `caption` | text v&nbsp;liště prohlížeče |
| `defaultYaw`, `defaultPitch` | výchozí směr pohledu, např. `"0deg"` (lze i&nbsp;v&nbsp;radiánech) |
| `defaultZoomLvl` | výchozí přiblížení 0–100 |
| `navbar` | tlačítka v&nbsp;liště a&nbsp;jejich pořadí |
| `lang` | texty tlačítek a&nbsp;hlášek |

<figure markdown>
![](../assets/cviceni12/krok2.png){ width="700" }
    <figcaption>Prohlížeč s&nbsp;popiskem a&nbsp;českými tlačítky</figcaption>
</figure>

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 2) Nastavení prohlížeče</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Virtuální prohlídka Frymburku</title>

            <!-- Styly knihovny Photo Sphere Viewer -->
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.css">
            <link rel="stylesheet" href="style.css">

            <!-- Import map: odkud se načtou knihovny použité ve skriptu -->
            <script type="importmap">
                {
                    "imports": {
                    "three": "https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js",
                    "@photo-sphere-viewer/core": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.module.js"
                    }
                }
            </script>
        </head>
        <body>

            <header>
                <h1>Virtuální prohlídka Frymburku</h1>
            </header>

            <!-- Kontejner, do kterého se vykreslí panorama -->
            <div id="viewer"></div>

            <script type="module" src="script.js"></script>
        </body>
        </html>
        ```

    === "style.css"

        ``` css
        body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            background: #1f2a2e;
        }

        header {
            background: #156570;
            color: white;
            padding: 12px 24px;
            border-left: 12px solid #f0ab00;
        }

        header h1 {
            margin: 0;
            font-size: 24px;
        }

        /* Prohlížeč vyplní zbytek okna pod záhlavím */
        #viewer {
            width: 100%;
            height: calc(100vh - 54px);
        }
        ```

    === "script.js"

        ``` js
        import { Viewer } from "@photo-sphere-viewer/core";

        // Český popis tlačítek
        const cestina = {
            zoom: "Přiblížení",
            zoomOut: "Oddálit",
            zoomIn: "Přiblížit",
            moveUp: "Nahoru",
            moveDown: "Dolů",
            moveLeft: "Doleva",
            moveRight: "Doprava",
            description: "Popis",
            download: "Stáhnout",
            fullscreen: "Celá obrazovka",
            loading: "Načítání…",
            menu: "Nabídka",
            close: "Zavřít",
            twoFingers: "Posouvejte dvěma prsty",
            ctrlZoom: "Přibližujte kolečkem se stisknutým Ctrl",
            loadError: "Panorama se nepodařilo načíst",
        };

        const viewer = new Viewer({
            container: "viewer",
            panorama: "assets/p1_kostel.jpg",
            caption: "Náměstí před kostelem sv. Bartoloměje",
            defaultYaw: "0deg",        // výchozí směr pohledu (0° = střed panoramatu)
            defaultPitch: "5deg",      // mírně nad obzor
            defaultZoomLvl: 30,        // 0 = nejširší záběr, 100 = největší přiblížení
            navbar: ["zoom", "move", "caption", "fullscreen"],
            lang: cestina,
        });
        ```


### 3) Značky s&nbsp;informacemi

Značky (*markers*) přidává plugin **MarkersPlugin**. Připojíme jeho styl a&nbsp;doplníme ho do import mapy:

``` html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin@5.15.1/index.css">
```

``` json
"@photo-sphere-viewer/markers-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin@5.15.1/index.module.js"
```

Každá značka má `id`, **polohu** v&nbsp;panoramatu (`yaw`, `pitch`), vzhled (zde `html` – vlastní kulatá ikona) a&nbsp;volitelně `tooltip` (text po najetí myší) a `content` (HTML obsah, který se po kliknutí otevře v&nbsp;bočním panelu).

``` js
import { Viewer } from "@photo-sphere-viewer/core";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";

// Český popis tlačítek
const cestina = {
    zoom: "Přiblížení",
    zoomOut: "Oddálit",
    zoomIn: "Přiblížit",
    moveUp: "Nahoru",
    moveDown: "Dolů",
    moveLeft: "Doleva",
    moveRight: "Doprava",
    description: "Popis",
    download: "Stáhnout",
    fullscreen: "Celá obrazovka",
    loading: "Načítání…",
    menu: "Nabídka",
    close: "Zavřít",
    twoFingers: "Posouvejte dvěma prsty",
    ctrlZoom: "Přibližujte kolečkem se stisknutým Ctrl",
    loadError: "Panorama se nepodařilo načíst",
};

const viewer = new Viewer({
    container: "viewer",
    panorama: "assets/p1_kostel.jpg",
    caption: "Náměstí před kostelem sv. Bartoloměje",
    defaultYaw: "0deg",
    defaultPitch: "5deg",
    defaultZoomLvl: 30,
    navbar: ["zoom", "move", "markers", "markersList", "caption", "fullscreen"],
    lang: { ...cestina, markers: "Značky", markersList: "Seznam značek" },
    plugins: [
        // Značky (markery): poloha jako směr (yaw) a výška nad obzorem (pitch)
        [MarkersPlugin, {
            markers: [
                {
                    id: "kostel",
                    position: { yaw: "3deg", pitch: "7deg" },
                    html: "<span class=\"znacka\">i</span>",
                    anchor: "center center",
                    tooltip: "Kostel sv. Bartoloměje",
                    content: "<h2>Kostel sv. Bartoloměje</h2>" +
                             "<p>Podle dostupných pramenů postaven roku 1277, v roce 1530 pozdně goticky přestavěn. " +
                             "Věž byla přestavěna roku 1870, interiér je barokní.</p>" +
                             "<img src=\"assets/kostel_letecky.jpg\" style=\"width:100%\">",
                },
                {
                    id: "vez",
                    position: { yaw: "7deg", pitch: "30deg" },
                    html: "<span class=\"znacka\">i</span>",
                    anchor: "center center",
                    tooltip: "Věž kostela – přestavěna roku 1870",
                },
            ],
        }],
    ],
});

// Po kliknutí na značku se otevře boční panel s obsahem "content"
const markers = viewer.getPlugin(MarkersPlugin);
markers.addEventListener("select-marker", ({ marker }) => {
    console.log("Vybraná značka:", marker.id);
});
```

Vzhled ikony nastavíme v `style.css`:

``` css
/* Vzhled značek */
.znacka {
    display: block;
    width: 28px;
    height: 28px;
    border: 3px solid white;
    border-radius: 50%;
    background: #f0ab00;
    color: #1f2a2e;
    font: bold 16px/28px Georgia, serif;
    text-align: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
    cursor: pointer;
}
```

!!! tip "&nbsp;<span>Jak zjistit polohu značky</span>"
    - **Z&nbsp;obrázku:** `yaw = (x / šířka − 0,5) · 360°`, `pitch = (0,5 − y / výška) · 180°`, kde *x*, *y* je pixel v&nbsp;panoramatu (např. v&nbsp;malování). Kostel na pixelu x = 2080, y = 940 → yaw ≈ 3°, pitch ≈ 7°.
    - **Kliknutím:** do skriptu dočasně přidáme `viewer.addEventListener("click", ({ data }) => console.log(data.yaw, data.pitch));` – po kliknutí do panoramatu se v&nbsp;konzoli vypíše poloha v&nbsp;radiánech.

<figure markdown>
![](../assets/cviceni12/krok3.png){ width="700" }
    <figcaption>Značky na kostele a&nbsp;věži, po kliknutí se otevře panel s&nbsp;textem a&nbsp;obrázkem</figcaption>
</figure>

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 3) Značky s informacemi</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Virtuální prohlídka Frymburku</title>

            <!-- Styly knihovny Photo Sphere Viewer -->
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="style.css">

            <!-- Import map: odkud se načtou knihovny použité ve skriptu -->
            <script type="importmap">
                {
                    "imports": {
                    "three": "https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js",
                    "@photo-sphere-viewer/core": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.module.js",
                    "@photo-sphere-viewer/markers-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin@5.15.1/index.module.js"
                    }
                }
            </script>
        </head>
        <body>

            <header>
                <h1>Virtuální prohlídka Frymburku</h1>
            </header>

            <!-- Kontejner, do kterého se vykreslí panorama -->
            <div id="viewer"></div>

            <script type="module" src="script.js"></script>
        </body>
        </html>
        ```

    === "style.css"

        ``` css
        body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            background: #1f2a2e;
        }

        header {
            background: #156570;
            color: white;
            padding: 12px 24px;
            border-left: 12px solid #f0ab00;
        }

        header h1 {
            margin: 0;
            font-size: 24px;
        }

        /* Prohlížeč vyplní zbytek okna pod záhlavím */
        #viewer {
            width: 100%;
            height: calc(100vh - 54px);
        }

        /* Vzhled značek */
        .znacka {
            display: block;
            width: 28px;
            height: 28px;
            border: 3px solid white;
            border-radius: 50%;
            background: #f0ab00;
            color: #1f2a2e;
            font: bold 16px/28px Georgia, serif;
            text-align: center;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
            cursor: pointer;
        }
        ```

    === "script.js"

        ``` js
        import { Viewer } from "@photo-sphere-viewer/core";
        import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";

        // Český popis tlačítek
        const cestina = {
            zoom: "Přiblížení",
            zoomOut: "Oddálit",
            zoomIn: "Přiblížit",
            moveUp: "Nahoru",
            moveDown: "Dolů",
            moveLeft: "Doleva",
            moveRight: "Doprava",
            description: "Popis",
            download: "Stáhnout",
            fullscreen: "Celá obrazovka",
            loading: "Načítání…",
            menu: "Nabídka",
            close: "Zavřít",
            twoFingers: "Posouvejte dvěma prsty",
            ctrlZoom: "Přibližujte kolečkem se stisknutým Ctrl",
            loadError: "Panorama se nepodařilo načíst",
        };

        const viewer = new Viewer({
            container: "viewer",
            panorama: "assets/p1_kostel.jpg",
            caption: "Náměstí před kostelem sv. Bartoloměje",
            defaultYaw: "0deg",
            defaultPitch: "5deg",
            defaultZoomLvl: 30,
            navbar: ["zoom", "move", "markers", "markersList", "caption", "fullscreen"],
            lang: { ...cestina, markers: "Značky", markersList: "Seznam značek" },
            plugins: [
                // Značky (markery): poloha jako směr (yaw) a výška nad obzorem (pitch)
                [MarkersPlugin, {
                    markers: [
                        {
                            id: "kostel",
                            position: { yaw: "3deg", pitch: "7deg" },
                            html: "<span class=\"znacka\">i</span>",
                            anchor: "center center",
                            tooltip: "Kostel sv. Bartoloměje",
                            content: "<h2>Kostel sv. Bartoloměje</h2>" +
                                     "<p>Podle dostupných pramenů postaven roku 1277, v roce 1530 pozdně goticky přestavěn. " +
                                     "Věž byla přestavěna roku 1870, interiér je barokní.</p>" +
                                     "<img src=\"assets/kostel_letecky.jpg\" style=\"width:100%\">",
                        },
                        {
                            id: "vez",
                            position: { yaw: "7deg", pitch: "30deg" },
                            html: "<span class=\"znacka\">i</span>",
                            anchor: "center center",
                            tooltip: "Věž kostela – přestavěna roku 1870",
                        },
                    ],
                }],
            ],
        });

        // Po kliknutí na značku se otevře boční panel s obsahem "content"
        const markers = viewer.getPlugin(MarkersPlugin);
        markers.addEventListener("select-marker", ({ marker }) => {
            console.log("Vybraná značka:", marker.id);
        });
        ```


### 4) Virtuální prohlídka

Panoramata propojíme pluginem **VirtualTourPlugin** (opět doplníme CSS a&nbsp;import mapu). Prohlídka se skládá ze **stanovišť** (*nodes*), každé má `id`, panorama, název a&nbsp;**odkazy** (*links*) na sousední stanoviště. Odkaz se v&nbsp;panoramatu zobrazí jako šipka ve směru `yaw`.

Protože střed našich panoramat míří na sever, směr šipky je **azimut** k&nbsp;dalšímu stanovišti. Spočítáme ho ze souřadnic stanovišť:

| Stanoviště | E (m od počátku) | N (m od počátku) |
|---|---|---|
| kostel – před kostelem | 0 | −40 |
| park – park s&nbsp;rybníčkem | 25 | 45 |
| breh – břeh Lipna | −50 | −55 |

Azimut z&nbsp;*kostela* do *parku*: `atan2(ΔE, ΔN) = atan2(25, 85) ≈ 16°`. Opačným směrem (z&nbsp;parku ke kostelu) je to 16° + 180° = 196°.

Značky teď patří ke konkrétnímu stanovišti, proto je přesuneme do vlastnosti `markers` stanoviště *kostel*. Panorama se už nezadává ve `Viewer`, ale ve stanovištích.

``` js
import { Viewer } from "@photo-sphere-viewer/core";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import { VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";

// Český popis tlačítek
const cestina = {
    zoom: "Přiblížení",
    zoomOut: "Oddálit",
    zoomIn: "Přiblížit",
    moveUp: "Nahoru",
    moveDown: "Dolů",
    moveLeft: "Doleva",
    moveRight: "Doprava",
    description: "Popis",
    download: "Stáhnout",
    fullscreen: "Celá obrazovka",
    loading: "Načítání…",
    menu: "Nabídka",
    close: "Zavřít",
    twoFingers: "Posouvejte dvěma prsty",
    ctrlZoom: "Přibližujte kolečkem se stisknutým Ctrl",
    loadError: "Panorama se nepodařilo načíst",
};

// Stanoviště prohlídky. Směr šipky (yaw) je azimut k dalšímu stanovišti:
// 0° = sever (střed našich panoramat), 90° = východ, 180° = jih, 270° = západ.
const stanoviste = [
    {
        id: "kostel",
        panorama: "assets/p1_kostel.jpg",
        name: "Před kostelem",
        caption: "Náměstí před kostelem sv. Bartoloměje",
        links: [
            { nodeId: "park", position: { yaw: "16deg", pitch: "0deg" } },
            { nodeId: "breh", position: { yaw: "253deg", pitch: "0deg" } },
        ],
        markers: [
            {
                id: "kostel",
                position: { yaw: "3deg", pitch: "7deg" },
                html: "<span class=\"znacka\">i</span>",
                anchor: "center center",
                tooltip: "Kostel sv. Bartoloměje",
                content: "<h2>Kostel sv. Bartoloměje</h2>" +
                         "<p>Podle dostupných pramenů postaven roku 1277, v roce 1530 pozdně goticky přestavěn. " +
                         "Věž byla přestavěna roku 1870, interiér je barokní.</p>" +
                         "<img src=\"assets/kostel_letecky.jpg\" style=\"width:100%\">",
            },
            {
                id: "vez",
                position: { yaw: "7deg", pitch: "30deg" },
                html: "<span class=\"znacka\">i</span>",
                anchor: "center center",
                tooltip: "Věž kostela – přestavěna roku 1870",
            },
        ],
    },
    {
        id: "park",
        panorama: "assets/p2_park.jpg",
        name: "Park s rybníčkem",
        caption: "Park na náměstí",
        links: [
            { nodeId: "kostel", position: { yaw: "196deg", pitch: "0deg" } },
            { nodeId: "breh", position: { yaw: "217deg", pitch: "0deg" } },
        ],
    },
    {
        id: "breh",
        panorama: "assets/p3_breh.jpg",
        name: "Břeh Lipna",
        caption: "Pod kostelem na břehu Lipenské nádrže",
        links: [
            { nodeId: "kostel", position: { yaw: "73deg", pitch: "0deg" } },
            { nodeId: "park", position: { yaw: "37deg", pitch: "0deg" } },
        ],
    },
];

const viewer = new Viewer({
    container: "viewer",
    defaultPitch: "5deg",
    defaultZoomLvl: 30,
    navbar: ["zoom", "move", "markersList", "caption", "fullscreen"],
    lang: { ...cestina, markersList: "Seznam značek" },
    plugins: [
        MarkersPlugin,
        // Virtuální prohlídka: stanoviště (nodes) propojená šipkami (links)
        [VirtualTourPlugin, {
            positionMode: "manual",
            renderMode: "3d",
            nodes: stanoviste,
            startNodeId: "kostel",
        }],
    ],
});
```

<figure markdown>
![](../assets/cviceni12/krok4.png){ width="700" }
    <figcaption>Šipky k&nbsp;dalším stanovištím, po najetí myší se zobrazí jejich název</figcaption>
</figure>

!!! tip "&nbsp;<span>Prohlídka podle GPS</span>"
    Pokud mají panoramata souřadnice GPS (fotky z&nbsp;mobilu nebo 360° kamery je mají v&nbsp;metadatech), můžeme nastavit `positionMode: "gps"` a&nbsp;stanovištím zadat `gps: [délka, šířka, výška]`. Směr šipek pak plugin spočítá sám. Panorama musí být natočené k&nbsp;severu, případně ho otočíme vlastností `sphereCorrection`.

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 4) Virtuální prohlídka</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Virtuální prohlídka Frymburku</title>

            <!-- Styly knihovny Photo Sphere Viewer -->
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/virtual-tour-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="style.css">

            <!-- Import map: odkud se načtou knihovny použité ve skriptu -->
            <script type="importmap">
                {
                    "imports": {
                    "three": "https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js",
                    "@photo-sphere-viewer/core": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.module.js",
                    "@photo-sphere-viewer/markers-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin@5.15.1/index.module.js",
                    "@photo-sphere-viewer/virtual-tour-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/virtual-tour-plugin@5.15.1/index.module.js"
                    }
                }
            </script>
        </head>
        <body>

            <header>
                <h1>Virtuální prohlídka Frymburku</h1>
            </header>

            <!-- Kontejner, do kterého se vykreslí panorama -->
            <div id="viewer"></div>

            <script type="module" src="script.js"></script>
        </body>
        </html>
        ```

    === "style.css"

        ``` css
        body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            background: #1f2a2e;
        }

        header {
            background: #156570;
            color: white;
            padding: 12px 24px;
            border-left: 12px solid #f0ab00;
        }

        header h1 {
            margin: 0;
            font-size: 24px;
        }

        /* Prohlížeč vyplní zbytek okna pod záhlavím */
        #viewer {
            width: 100%;
            height: calc(100vh - 54px);
        }

        /* Vzhled značek */
        .znacka {
            display: block;
            width: 28px;
            height: 28px;
            border: 3px solid white;
            border-radius: 50%;
            background: #f0ab00;
            color: #1f2a2e;
            font: bold 16px/28px Georgia, serif;
            text-align: center;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
            cursor: pointer;
        }
        ```

    === "script.js"

        ``` js
        import { Viewer } from "@photo-sphere-viewer/core";
        import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
        import { VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";

        // Český popis tlačítek
        const cestina = {
            zoom: "Přiblížení",
            zoomOut: "Oddálit",
            zoomIn: "Přiblížit",
            moveUp: "Nahoru",
            moveDown: "Dolů",
            moveLeft: "Doleva",
            moveRight: "Doprava",
            description: "Popis",
            download: "Stáhnout",
            fullscreen: "Celá obrazovka",
            loading: "Načítání…",
            menu: "Nabídka",
            close: "Zavřít",
            twoFingers: "Posouvejte dvěma prsty",
            ctrlZoom: "Přibližujte kolečkem se stisknutým Ctrl",
            loadError: "Panorama se nepodařilo načíst",
        };

        // Stanoviště prohlídky. Směr šipky (yaw) je azimut k dalšímu stanovišti:
        // 0° = sever (střed našich panoramat), 90° = východ, 180° = jih, 270° = západ.
        const stanoviste = [
            {
                id: "kostel",
                panorama: "assets/p1_kostel.jpg",
                name: "Před kostelem",
                caption: "Náměstí před kostelem sv. Bartoloměje",
                links: [
                    { nodeId: "park", position: { yaw: "16deg", pitch: "0deg" } },
                    { nodeId: "breh", position: { yaw: "253deg", pitch: "0deg" } },
                ],
                markers: [
                    {
                        id: "kostel",
                        position: { yaw: "3deg", pitch: "7deg" },
                        html: "<span class=\"znacka\">i</span>",
                        anchor: "center center",
                        tooltip: "Kostel sv. Bartoloměje",
                        content: "<h2>Kostel sv. Bartoloměje</h2>" +
                                 "<p>Podle dostupných pramenů postaven roku 1277, v roce 1530 pozdně goticky přestavěn. " +
                                 "Věž byla přestavěna roku 1870, interiér je barokní.</p>" +
                                 "<img src=\"assets/kostel_letecky.jpg\" style=\"width:100%\">",
                    },
                    {
                        id: "vez",
                        position: { yaw: "7deg", pitch: "30deg" },
                        html: "<span class=\"znacka\">i</span>",
                        anchor: "center center",
                        tooltip: "Věž kostela – přestavěna roku 1870",
                    },
                ],
            },
            {
                id: "park",
                panorama: "assets/p2_park.jpg",
                name: "Park s rybníčkem",
                caption: "Park na náměstí",
                links: [
                    { nodeId: "kostel", position: { yaw: "196deg", pitch: "0deg" } },
                    { nodeId: "breh", position: { yaw: "217deg", pitch: "0deg" } },
                ],
            },
            {
                id: "breh",
                panorama: "assets/p3_breh.jpg",
                name: "Břeh Lipna",
                caption: "Pod kostelem na břehu Lipenské nádrže",
                links: [
                    { nodeId: "kostel", position: { yaw: "73deg", pitch: "0deg" } },
                    { nodeId: "park", position: { yaw: "37deg", pitch: "0deg" } },
                ],
            },
        ];

        const viewer = new Viewer({
            container: "viewer",
            defaultPitch: "5deg",
            defaultZoomLvl: 30,
            navbar: ["zoom", "move", "markersList", "caption", "fullscreen"],
            lang: { ...cestina, markersList: "Seznam značek" },
            plugins: [
                MarkersPlugin,
                // Virtuální prohlídka: stanoviště (nodes) propojená šipkami (links)
                [VirtualTourPlugin, {
                    positionMode: "manual",
                    renderMode: "3d",
                    nodes: stanoviste,
                    startNodeId: "kostel",
                }],
            ],
        });
        ```


### 5) Mapa a&nbsp;kompas

**MapPlugin** zobrazí v&nbsp;rohu mapu s&nbsp;aktuálním stanovištěm a&nbsp;výsečí směru pohledu, **CompassPlugin** kompas se světovými stranami a&nbsp;směry k&nbsp;dalším stanovištím. Oba pluginy opět doplníme do CSS a&nbsp;import mapy.

Mapou je obrázek `assets/mapa.jpg` (výřez 320 × 320 m, 0,5 m/px, sever nahoře). Při použití s&nbsp;VirtualTourPlugin se cesta k&nbsp;mapě nezadává v&nbsp;MapPlugin, ale ve vlastnosti `map: { imageUrl: ... }` pluginu VirtualTourPlugin. Polohu stanoviště na mapě zadáme v&nbsp;**pixelech** od levého horního rohu do vlastnosti `map` stanoviště:

```
x = (E − Emin) / velikost_pixelu = (0 + 160) / 0,5 = 320
y = (Nmax − N) / velikost_pixelu = (160 + 40) / 0,5 = 400
```

``` js
import { Viewer } from "@photo-sphere-viewer/core";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import { VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";
import { MapPlugin } from "@photo-sphere-viewer/map-plugin";
import { CompassPlugin } from "@photo-sphere-viewer/compass-plugin";

// Český popis tlačítek
const cestina = {
    zoom: "Přiblížení",
    zoomOut: "Oddálit",
    zoomIn: "Přiblížit",
    moveUp: "Nahoru",
    moveDown: "Dolů",
    moveLeft: "Doleva",
    moveRight: "Doprava",
    description: "Popis",
    download: "Stáhnout",
    fullscreen: "Celá obrazovka",
    loading: "Načítání…",
    menu: "Nabídka",
    close: "Zavřít",
    twoFingers: "Posouvejte dvěma prsty",
    ctrlZoom: "Přibližujte kolečkem se stisknutým Ctrl",
    loadError: "Panorama se nepodařilo načíst",
};

// map: { x, y } = poloha stanoviště na obrázku mapy v pixelech (od levého horního rohu)
// Stanoviště prohlídky. Směr šipky (yaw) je azimut k dalšímu stanovišti:
// 0° = sever (střed našich panoramat), 90° = východ, 180° = jih, 270° = západ.
const stanoviste = [
    {
        id: "kostel",
        panorama: "assets/p1_kostel.jpg",
        name: "Před kostelem",
        map: { x: 320, y: 400 },
        caption: "Náměstí před kostelem sv. Bartoloměje",
        links: [
            { nodeId: "park", position: { yaw: "16deg", pitch: "0deg" } },
            { nodeId: "breh", position: { yaw: "253deg", pitch: "0deg" } },
        ],
        markers: [
            {
                id: "kostel",
                position: { yaw: "3deg", pitch: "7deg" },
                html: "<span class=\"znacka\">i</span>",
                anchor: "center center",
                tooltip: "Kostel sv. Bartoloměje",
                content: "<h2>Kostel sv. Bartoloměje</h2>" +
                         "<p>Podle dostupných pramenů postaven roku 1277, v roce 1530 pozdně goticky přestavěn. " +
                         "Věž byla přestavěna roku 1870, interiér je barokní.</p>" +
                         "<img src=\"assets/kostel_letecky.jpg\" style=\"width:100%\">",
            },
            {
                id: "vez",
                position: { yaw: "7deg", pitch: "30deg" },
                html: "<span class=\"znacka\">i</span>",
                anchor: "center center",
                tooltip: "Věž kostela – přestavěna roku 1870",
            },
        ],
    },
    {
        id: "park",
        panorama: "assets/p2_park.jpg",
        name: "Park s rybníčkem",
        map: { x: 370, y: 230 },
        caption: "Park na náměstí",
        links: [
            { nodeId: "kostel", position: { yaw: "196deg", pitch: "0deg" } },
            { nodeId: "breh", position: { yaw: "217deg", pitch: "0deg" } },
        ],
    },
    {
        id: "breh",
        panorama: "assets/p3_breh.jpg",
        name: "Břeh Lipna",
        map: { x: 220, y: 430 },
        caption: "Pod kostelem na břehu Lipenské nádrže",
        links: [
            { nodeId: "kostel", position: { yaw: "73deg", pitch: "0deg" } },
            { nodeId: "park", position: { yaw: "37deg", pitch: "0deg" } },
        ],
    },
];

const viewer = new Viewer({
    container: "viewer",
    defaultPitch: "5deg",
    defaultZoomLvl: 30,
    navbar: ["zoom", "move", "markersList", "caption", "fullscreen"],
    lang: { ...cestina, markersList: "Seznam značek", map: "Mapa", mapMaximize: "Zvětšit",
            mapMinimize: "Zmenšit", mapNorth: "Natočit k severu", mapReset: "Výchozí pohled" },
    plugins: [
        MarkersPlugin,
        // Mapa v rohu: obrázek mapy, aktuální stanoviště a výseč směru pohledu
        [MapPlugin, {
            size: "220px",
            position: "bottom left",
            defaultZoom: 60,
        }],
        // Kompas: světové strany a směry k dalším stanovištím
        [CompassPlugin, {
            size: "110px",
            position: "top right",
        }],
        [VirtualTourPlugin, {
            positionMode: "manual",
            renderMode: "3d",
            // obrázek mapy pro MapPlugin (polohy stanovišť jsou v uzlech, vlastnost map)
            map: { imageUrl: "assets/mapa.jpg" },
            nodes: stanoviste,
            startNodeId: "kostel",
        }],
    ],
});
```

<figure markdown>
![](../assets/cviceni12/krok5.png){ width="700" }
    <figcaption>Mapa se stanovišti a&nbsp;výsečí pohledu, kompas vpravo nahoře</figcaption>
</figure>

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 5) Mapa a kompas</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Virtuální prohlídka Frymburku</title>

            <!-- Styly knihovny Photo Sphere Viewer -->
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/virtual-tour-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/map-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/compass-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="style.css">

            <!-- Import map: odkud se načtou knihovny použité ve skriptu -->
            <script type="importmap">
                {
                    "imports": {
                    "three": "https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js",
                    "@photo-sphere-viewer/core": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.module.js",
                    "@photo-sphere-viewer/markers-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin@5.15.1/index.module.js",
                    "@photo-sphere-viewer/virtual-tour-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/virtual-tour-plugin@5.15.1/index.module.js",
                    "@photo-sphere-viewer/map-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/map-plugin@5.15.1/index.module.js",
                    "@photo-sphere-viewer/compass-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/compass-plugin@5.15.1/index.module.js"
                    }
                }
            </script>
        </head>
        <body>

            <header>
                <h1>Virtuální prohlídka Frymburku</h1>
            </header>

            <!-- Kontejner, do kterého se vykreslí panorama -->
            <div id="viewer"></div>

            <script type="module" src="script.js"></script>
        </body>
        </html>
        ```

    === "style.css"

        ``` css
        body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            background: #1f2a2e;
        }

        header {
            background: #156570;
            color: white;
            padding: 12px 24px;
            border-left: 12px solid #f0ab00;
        }

        header h1 {
            margin: 0;
            font-size: 24px;
        }

        /* Prohlížeč vyplní zbytek okna pod záhlavím */
        #viewer {
            width: 100%;
            height: calc(100vh - 54px);
        }

        /* Vzhled značek */
        .znacka {
            display: block;
            width: 28px;
            height: 28px;
            border: 3px solid white;
            border-radius: 50%;
            background: #f0ab00;
            color: #1f2a2e;
            font: bold 16px/28px Georgia, serif;
            text-align: center;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
            cursor: pointer;
        }
        ```

    === "script.js"

        ``` js
        import { Viewer } from "@photo-sphere-viewer/core";
        import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
        import { VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";
        import { MapPlugin } from "@photo-sphere-viewer/map-plugin";
        import { CompassPlugin } from "@photo-sphere-viewer/compass-plugin";

        // Český popis tlačítek
        const cestina = {
            zoom: "Přiblížení",
            zoomOut: "Oddálit",
            zoomIn: "Přiblížit",
            moveUp: "Nahoru",
            moveDown: "Dolů",
            moveLeft: "Doleva",
            moveRight: "Doprava",
            description: "Popis",
            download: "Stáhnout",
            fullscreen: "Celá obrazovka",
            loading: "Načítání…",
            menu: "Nabídka",
            close: "Zavřít",
            twoFingers: "Posouvejte dvěma prsty",
            ctrlZoom: "Přibližujte kolečkem se stisknutým Ctrl",
            loadError: "Panorama se nepodařilo načíst",
        };

        // map: { x, y } = poloha stanoviště na obrázku mapy v pixelech (od levého horního rohu)
        // Stanoviště prohlídky. Směr šipky (yaw) je azimut k dalšímu stanovišti:
        // 0° = sever (střed našich panoramat), 90° = východ, 180° = jih, 270° = západ.
        const stanoviste = [
            {
                id: "kostel",
                panorama: "assets/p1_kostel.jpg",
                name: "Před kostelem",
                map: { x: 320, y: 400 },
                caption: "Náměstí před kostelem sv. Bartoloměje",
                links: [
                    { nodeId: "park", position: { yaw: "16deg", pitch: "0deg" } },
                    { nodeId: "breh", position: { yaw: "253deg", pitch: "0deg" } },
                ],
                markers: [
                    {
                        id: "kostel",
                        position: { yaw: "3deg", pitch: "7deg" },
                        html: "<span class=\"znacka\">i</span>",
                        anchor: "center center",
                        tooltip: "Kostel sv. Bartoloměje",
                        content: "<h2>Kostel sv. Bartoloměje</h2>" +
                                 "<p>Podle dostupných pramenů postaven roku 1277, v roce 1530 pozdně goticky přestavěn. " +
                                 "Věž byla přestavěna roku 1870, interiér je barokní.</p>" +
                                 "<img src=\"assets/kostel_letecky.jpg\" style=\"width:100%\">",
                    },
                    {
                        id: "vez",
                        position: { yaw: "7deg", pitch: "30deg" },
                        html: "<span class=\"znacka\">i</span>",
                        anchor: "center center",
                        tooltip: "Věž kostela – přestavěna roku 1870",
                    },
                ],
            },
            {
                id: "park",
                panorama: "assets/p2_park.jpg",
                name: "Park s rybníčkem",
                map: { x: 370, y: 230 },
                caption: "Park na náměstí",
                links: [
                    { nodeId: "kostel", position: { yaw: "196deg", pitch: "0deg" } },
                    { nodeId: "breh", position: { yaw: "217deg", pitch: "0deg" } },
                ],
            },
            {
                id: "breh",
                panorama: "assets/p3_breh.jpg",
                name: "Břeh Lipna",
                map: { x: 220, y: 430 },
                caption: "Pod kostelem na břehu Lipenské nádrže",
                links: [
                    { nodeId: "kostel", position: { yaw: "73deg", pitch: "0deg" } },
                    { nodeId: "park", position: { yaw: "37deg", pitch: "0deg" } },
                ],
            },
        ];

        const viewer = new Viewer({
            container: "viewer",
            defaultPitch: "5deg",
            defaultZoomLvl: 30,
            navbar: ["zoom", "move", "markersList", "caption", "fullscreen"],
            lang: { ...cestina, markersList: "Seznam značek", map: "Mapa", mapMaximize: "Zvětšit",
                    mapMinimize: "Zmenšit", mapNorth: "Natočit k severu", mapReset: "Výchozí pohled" },
            plugins: [
                MarkersPlugin,
                // Mapa v rohu: obrázek mapy, aktuální stanoviště a výseč směru pohledu
                [MapPlugin, {
                    size: "220px",
                    position: "bottom left",
                    defaultZoom: 60,
                }],
                // Kompas: světové strany a směry k dalším stanovištím
                [CompassPlugin, {
                    size: "110px",
                    position: "top right",
                }],
                [VirtualTourPlugin, {
                    positionMode: "manual",
                    renderMode: "3d",
                    // obrázek mapy pro MapPlugin (polohy stanovišť jsou v uzlech, vlastnost map)
                    map: { imageUrl: "assets/mapa.jpg" },
                    nodes: stanoviste,
                    startNodeId: "kostel",
                }],
            ],
        });
        ```


### 6) Galerie, popisy a&nbsp;automatické otáčení

Na závěr přidáme:

- **GalleryPlugin** – lišta s&nbsp;náhledy všech stanovišť (náhled `thumbnail` u&nbsp;každého stanoviště),
- **popis stanoviště** – vlastnost `description`, zobrazí se tlačítkem *Popis* v&nbsp;liště,
- **AutorotatePlugin** – po 5 s&nbsp;nečinnosti se panorama začne pomalu otáčet (plugin nemá vlastní CSS),
- plynulý **přechod** mezi stanovišti (`transitionOptions`).

``` js
import { Viewer } from "@photo-sphere-viewer/core";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import { VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";
import { MapPlugin } from "@photo-sphere-viewer/map-plugin";
import { CompassPlugin } from "@photo-sphere-viewer/compass-plugin";
import { GalleryPlugin } from "@photo-sphere-viewer/gallery-plugin";
import { AutorotatePlugin } from "@photo-sphere-viewer/autorotate-plugin";

// Český popis tlačítek
const cestina = {
    zoom: "Přiblížení",
    zoomOut: "Oddálit",
    zoomIn: "Přiblížit",
    moveUp: "Nahoru",
    moveDown: "Dolů",
    moveLeft: "Doleva",
    moveRight: "Doprava",
    description: "Popis",
    download: "Stáhnout",
    fullscreen: "Celá obrazovka",
    loading: "Načítání…",
    menu: "Nabídka",
    close: "Zavřít",
    twoFingers: "Posouvejte dvěma prsty",
    ctrlZoom: "Přibližujte kolečkem se stisknutým Ctrl",
    loadError: "Panorama se nepodařilo načíst",
};

// thumbnail = náhled do galerie, description = text do panelu „Popis“
// Stanoviště prohlídky. Směr šipky (yaw) je azimut k dalšímu stanovišti:
// 0° = sever (střed našich panoramat), 90° = východ, 180° = jih, 270° = západ.
const stanoviste = [
    {
        id: "kostel",
        panorama: "assets/p1_kostel.jpg",
        name: "Před kostelem",
        thumbnail: "assets/p1_kostel_nahled.jpg",
        description: "<p>Stanoviště na náměstí jižně od kostela. Panorama je vyrenderované z 3D modelu Frymburku.</p>",
        map: { x: 320, y: 400 },
        caption: "Náměstí před kostelem sv. Bartoloměje",
        links: [
            { nodeId: "park", position: { yaw: "16deg", pitch: "0deg" } },
            { nodeId: "breh", position: { yaw: "253deg", pitch: "0deg" } },
        ],
        markers: [
            {
                id: "kostel",
                position: { yaw: "3deg", pitch: "7deg" },
                html: "<span class=\"znacka\">i</span>",
                anchor: "center center",
                tooltip: "Kostel sv. Bartoloměje",
                content: "<h2>Kostel sv. Bartoloměje</h2>" +
                         "<p>Podle dostupných pramenů postaven roku 1277, v roce 1530 pozdně goticky přestavěn. " +
                         "Věž byla přestavěna roku 1870, interiér je barokní.</p>" +
                         "<img src=\"assets/kostel_letecky.jpg\" style=\"width:100%\">",
            },
            {
                id: "vez",
                position: { yaw: "7deg", pitch: "30deg" },
                html: "<span class=\"znacka\">i</span>",
                anchor: "center center",
                tooltip: "Věž kostela – přestavěna roku 1870",
            },
        ],
    },
    {
        id: "park",
        panorama: "assets/p2_park.jpg",
        name: "Park s rybníčkem",
        thumbnail: "assets/p2_park_nahled.jpg",
        description: "<p>Park s rybníčkem severovýchodně od kostela.</p>",
        map: { x: 370, y: 230 },
        caption: "Park na náměstí",
        links: [
            { nodeId: "kostel", position: { yaw: "196deg", pitch: "0deg" } },
            { nodeId: "breh", position: { yaw: "217deg", pitch: "0deg" } },
        ],
    },
    {
        id: "breh",
        panorama: "assets/p3_breh.jpg",
        name: "Břeh Lipna",
        thumbnail: "assets/p3_breh_nahled.jpg",
        description: "<p>Břeh Lipenské nádrže pod kostelem. Nádrž byla dokončena roku 1959.</p>",
        map: { x: 220, y: 430 },
        caption: "Pod kostelem na břehu Lipenské nádrže",
        links: [
            { nodeId: "kostel", position: { yaw: "73deg", pitch: "0deg" } },
            { nodeId: "park", position: { yaw: "37deg", pitch: "0deg" } },
        ],
    },
];

const viewer = new Viewer({
    container: "viewer",
    defaultPitch: "5deg",
    defaultZoomLvl: 30,
    navbar: ["autorotate", "zoom", "move", "gallery", "markersList", "description", "caption", "fullscreen"],
    lang: { ...cestina, markersList: "Seznam značek", gallery: "Galerie", autorotate: "Automatické otáčení", map: "Mapa",
            mapMaximize: "Zvětšit", mapMinimize: "Zmenšit", mapNorth: "Natočit k severu",
            mapReset: "Výchozí pohled" },
    plugins: [
        MarkersPlugin,
        [MapPlugin, {
            size: "220px",
            position: "bottom left",
            defaultZoom: 60,
        }],
        [CompassPlugin, {
            size: "110px",
            position: "top right",
        }],
        // Galerie: náhledy všech stanovišť ve spodní liště
        [GalleryPlugin, {
            thumbnailSize: { width: 160, height: 80 },
        }],
        // Automatické otáčení po 5 s nečinnosti
        [AutorotatePlugin, {
            autostartDelay: 5000,
            autostartOnIdle: true,
            autorotateSpeed: "1rpm",
        }],
        [VirtualTourPlugin, {
            positionMode: "manual",
            renderMode: "3d",
            // obrázek mapy pro MapPlugin (polohy stanovišť jsou v uzlech, vlastnost map)
            map: { imageUrl: "assets/mapa.jpg" },
            nodes: stanoviste,
            startNodeId: "kostel",
            // Plynulý přechod mezi stanovišti
            transitionOptions: { showLoader: true, speed: "20rpm", effect: "fade", rotation: true },
        }],
    ],
});
```

<figure markdown>
![](../assets/cviceni12/krok6.png){ width="700" }
    <figcaption>Hotová prohlídka s&nbsp;galerií stanovišť</figcaption>
</figure>

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 6) Galerie, popisy a automatické otáčení</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Virtuální prohlídka Frymburku</title>

            <!-- Styly knihovny Photo Sphere Viewer -->
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/virtual-tour-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/map-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/compass-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/gallery-plugin@5.15.1/index.css">
            <link rel="stylesheet" href="style.css">

            <!-- Import map: odkud se načtou knihovny použité ve skriptu -->
            <script type="importmap">
                {
                    "imports": {
                    "three": "https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js",
                    "@photo-sphere-viewer/core": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core@5.15.1/index.module.js",
                    "@photo-sphere-viewer/markers-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin@5.15.1/index.module.js",
                    "@photo-sphere-viewer/virtual-tour-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/virtual-tour-plugin@5.15.1/index.module.js",
                    "@photo-sphere-viewer/map-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/map-plugin@5.15.1/index.module.js",
                    "@photo-sphere-viewer/compass-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/compass-plugin@5.15.1/index.module.js",
                    "@photo-sphere-viewer/gallery-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/gallery-plugin@5.15.1/index.module.js",
                    "@photo-sphere-viewer/autorotate-plugin": "https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/autorotate-plugin@5.15.1/index.module.js"
                    }
                }
            </script>
        </head>
        <body>

            <header>
                <h1>Virtuální prohlídka Frymburku</h1>
            </header>

            <!-- Kontejner, do kterého se vykreslí panorama -->
            <div id="viewer"></div>

            <script type="module" src="script.js"></script>
        </body>
        </html>
        ```

    === "style.css"

        ``` css
        body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            background: #1f2a2e;
        }

        header {
            background: #156570;
            color: white;
            padding: 12px 24px;
            border-left: 12px solid #f0ab00;
        }

        header h1 {
            margin: 0;
            font-size: 24px;
        }

        /* Prohlížeč vyplní zbytek okna pod záhlavím */
        #viewer {
            width: 100%;
            height: calc(100vh - 54px);
        }

        /* Vzhled značek */
        .znacka {
            display: block;
            width: 28px;
            height: 28px;
            border: 3px solid white;
            border-radius: 50%;
            background: #f0ab00;
            color: #1f2a2e;
            font: bold 16px/28px Georgia, serif;
            text-align: center;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
            cursor: pointer;
        }
        ```

    === "script.js"

        ``` js
        import { Viewer } from "@photo-sphere-viewer/core";
        import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
        import { VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";
        import { MapPlugin } from "@photo-sphere-viewer/map-plugin";
        import { CompassPlugin } from "@photo-sphere-viewer/compass-plugin";
        import { GalleryPlugin } from "@photo-sphere-viewer/gallery-plugin";
        import { AutorotatePlugin } from "@photo-sphere-viewer/autorotate-plugin";

        // Český popis tlačítek
        const cestina = {
            zoom: "Přiblížení",
            zoomOut: "Oddálit",
            zoomIn: "Přiblížit",
            moveUp: "Nahoru",
            moveDown: "Dolů",
            moveLeft: "Doleva",
            moveRight: "Doprava",
            description: "Popis",
            download: "Stáhnout",
            fullscreen: "Celá obrazovka",
            loading: "Načítání…",
            menu: "Nabídka",
            close: "Zavřít",
            twoFingers: "Posouvejte dvěma prsty",
            ctrlZoom: "Přibližujte kolečkem se stisknutým Ctrl",
            loadError: "Panorama se nepodařilo načíst",
        };

        // thumbnail = náhled do galerie, description = text do panelu „Popis“
        // Stanoviště prohlídky. Směr šipky (yaw) je azimut k dalšímu stanovišti:
        // 0° = sever (střed našich panoramat), 90° = východ, 180° = jih, 270° = západ.
        const stanoviste = [
            {
                id: "kostel",
                panorama: "assets/p1_kostel.jpg",
                name: "Před kostelem",
                thumbnail: "assets/p1_kostel_nahled.jpg",
                description: "<p>Stanoviště na náměstí jižně od kostela. Panorama je vyrenderované z 3D modelu Frymburku.</p>",
                map: { x: 320, y: 400 },
                caption: "Náměstí před kostelem sv. Bartoloměje",
                links: [
                    { nodeId: "park", position: { yaw: "16deg", pitch: "0deg" } },
                    { nodeId: "breh", position: { yaw: "253deg", pitch: "0deg" } },
                ],
                markers: [
                    {
                        id: "kostel",
                        position: { yaw: "3deg", pitch: "7deg" },
                        html: "<span class=\"znacka\">i</span>",
                        anchor: "center center",
                        tooltip: "Kostel sv. Bartoloměje",
                        content: "<h2>Kostel sv. Bartoloměje</h2>" +
                                 "<p>Podle dostupných pramenů postaven roku 1277, v roce 1530 pozdně goticky přestavěn. " +
                                 "Věž byla přestavěna roku 1870, interiér je barokní.</p>" +
                                 "<img src=\"assets/kostel_letecky.jpg\" style=\"width:100%\">",
                    },
                    {
                        id: "vez",
                        position: { yaw: "7deg", pitch: "30deg" },
                        html: "<span class=\"znacka\">i</span>",
                        anchor: "center center",
                        tooltip: "Věž kostela – přestavěna roku 1870",
                    },
                ],
            },
            {
                id: "park",
                panorama: "assets/p2_park.jpg",
                name: "Park s rybníčkem",
                thumbnail: "assets/p2_park_nahled.jpg",
                description: "<p>Park s rybníčkem severovýchodně od kostela.</p>",
                map: { x: 370, y: 230 },
                caption: "Park na náměstí",
                links: [
                    { nodeId: "kostel", position: { yaw: "196deg", pitch: "0deg" } },
                    { nodeId: "breh", position: { yaw: "217deg", pitch: "0deg" } },
                ],
            },
            {
                id: "breh",
                panorama: "assets/p3_breh.jpg",
                name: "Břeh Lipna",
                thumbnail: "assets/p3_breh_nahled.jpg",
                description: "<p>Břeh Lipenské nádrže pod kostelem. Nádrž byla dokončena roku 1959.</p>",
                map: { x: 220, y: 430 },
                caption: "Pod kostelem na břehu Lipenské nádrže",
                links: [
                    { nodeId: "kostel", position: { yaw: "73deg", pitch: "0deg" } },
                    { nodeId: "park", position: { yaw: "37deg", pitch: "0deg" } },
                ],
            },
        ];

        const viewer = new Viewer({
            container: "viewer",
            defaultPitch: "5deg",
            defaultZoomLvl: 30,
            navbar: ["autorotate", "zoom", "move", "gallery", "markersList", "description", "caption", "fullscreen"],
            lang: { ...cestina, markersList: "Seznam značek", gallery: "Galerie", autorotate: "Automatické otáčení", map: "Mapa",
                    mapMaximize: "Zvětšit", mapMinimize: "Zmenšit", mapNorth: "Natočit k severu",
                    mapReset: "Výchozí pohled" },
            plugins: [
                MarkersPlugin,
                [MapPlugin, {
                    size: "220px",
                    position: "bottom left",
                    defaultZoom: 60,
                }],
                [CompassPlugin, {
                    size: "110px",
                    position: "top right",
                }],
                // Galerie: náhledy všech stanovišť ve spodní liště
                [GalleryPlugin, {
                    thumbnailSize: { width: 160, height: 80 },
                }],
                // Automatické otáčení po 5 s nečinnosti
                [AutorotatePlugin, {
                    autostartDelay: 5000,
                    autostartOnIdle: true,
                    autorotateSpeed: "1rpm",
                }],
                [VirtualTourPlugin, {
                    positionMode: "manual",
                    renderMode: "3d",
                    // obrázek mapy pro MapPlugin (polohy stanovišť jsou v uzlech, vlastnost map)
                    map: { imageUrl: "assets/mapa.jpg" },
                    nodes: stanoviste,
                    startNodeId: "kostel",
                    // Plynulý přechod mezi stanovišti
                    transitionOptions: { showLoader: true, speed: "20rpm", effect: "fade", rotation: true },
                }],
            ],
        });
        ```


## Publikace

Prohlídku publikujeme stejně jako minulý týden na **GitHub Pages** (nový repozitář, *Upload files*, **Settings → Pages**). Panoramata v&nbsp;podkladech mají jen několik stovek kB (fotografie z&nbsp;360° kamery bývají 2–5 MB), celý projekt se tak vejde do limitů GitHubu.

## Panorama z&nbsp;vlastního 3D modelu

Panoramata nemusíme fotit. Pokud máme 3D model území (terén, budovy, stromy – např. scénu z&nbsp;cvičení 10), můžeme je vyrenderovat přímo v&nbsp;prohlížeči nástrojem **Panorama z&nbsp;3D modelu**. Nástroj je napsaný v&nbsp;Three.js, nic se neinstaluje a&nbsp;běží v&nbsp;prohlížeči.

[Otevřít nástroj](../assets/cviceni12/panorama/index.html){ .md-button .md-button--primary target="_blank" } [nástroj ke stažení](../assets/cviceni12/panorama_nastroj.zip){ .md-button }

<figure markdown>
![](../assets/cviceni12/nastroj.png){ width="800" }
    <figcaption>Nástroj Panorama z&nbsp;3D modelu se třemi stanovišti ve scéně Frymburku</figcaption>
</figure>

**Postup:**

1. **Export modelu do GLB.** V&nbsp;QGIS2threejs: *File → Save Scene As → glTF (.gltf,.glb)* a&nbsp;zvolíme formát `.glb` (jeden soubor). Převýšení (*Z&nbsp;exaggeration*) necháme 1. Jde to i&nbsp;ze SketchUpu nebo Blenderu.
2. **Načtení modelu.** Tlačítkem *Načíst model* nebo přetažením souboru do okna. Pro vyzkoušení je připravená *Ukázková scéna Frymburk*.
3. **Kontrola severu.** Kompas vpravo nahoře ukazuje, kde je podle nástroje sever. Pokud nesouhlasí se známým objektem v&nbsp;modelu, změníme volbu *Sever modelu*. Výchozí je osa −Z, jak ji používá formát glTF.
4. **Stanoviště.** Kliknutím do modelu přidáme stanoviště. Název se použije jako název souboru, proto bez mezer a&nbsp;diakritiky. Tlačítkem *Pohled* se ze stanoviště rozhlédneme a&nbsp;zkontrolujeme, co bude v&nbsp;panoramatu vidět.
5. **Render.** *Render* u&nbsp;stanoviště (nebo *Vyrenderovat všechna stanoviště*) stáhne panorama `nazev.jpg` a&nbsp;náhled `nazev_nahled.jpg`. Střed panoramatu míří na sever, výška oka je 1,7 m nad terénem.
6. **Mapa a&nbsp;kód.** *Stáhnout mapu* uloží pohled shora `mapa.jpg`. V&nbsp;textovém poli je pak hotové pole `stanoviste` pro VirtualTourPlugin: azimuty šipek mezi všemi stanovišti a&nbsp;polohy na mapě v&nbsp;pixelech. Stačí ho zkopírovat do `script.js` z&nbsp;kroku 6, doplnit názvy a&nbsp;popisy a&nbsp;smazat odkazy, které nechceme.

!!! note "&nbsp;<span>Jak nástroj funguje</span>"
    Na stanoviště postaví `THREE.CubeCamera`, která vyfotí scénu do šesti směrů (krychlová mapa, *cube map*). Krátký shader pak pro každý pixel výsledného obrázku spočítá směr `yaw`/`pitch` a&nbsp;přečte barvu z&nbsp;krychlové mapy – tím vznikne ekvidistantní válcová projekce. Kód je v&nbsp;souboru `script.js` s&nbsp;komentáři, render panoramatu najdete ve funkci `renderPanorama`.

## Samostatná práce

Vytvořte prohlídku z&nbsp;**vlastních panoramat** (alespoň tři stanoviště), např. z&nbsp;mobilu v&nbsp;režimu *Panorama / Photo Sphere*, vyrenderovaných nástrojem *Panorama z&nbsp;3D modelu* z&nbsp;vlastní scény nebo z&nbsp;Blenderu:

- panoramata zmenšená na 4096 × 2048 px,
- propojení stanovišť šipkami ve správném směru,
- alespoň tři značky s&nbsp;textem nebo obrázkem,
- mapa s&nbsp;polohou stanovišť,
- publikace na GitHub Pages.

!!! tip "&nbsp;<span>Panorama z Blenderu</span>"
    Kamera → *Object Data Properties* → *Type* **Panoramic**, *Panorama Type* **Equirectangular** (vykresluje jen **Cycles**). Rozlišení nastavíme 4096 × 2048 px, kameru umístíme do výšky očí (asi 1,7 m nad terén) s&nbsp;natočením *Rotation X* = 90°, *Z* = 0° – střed panoramatu pak míří na sever (osa Y).

???+ note "&nbsp;<span style="color:#448aff">Užitečné odkazy</span>"
    - Photo Sphere Viewer – dokumentace a&nbsp;příklady: <https://photo-sphere-viewer.js.org/>
    - Pannellum: <https://pannellum.org/>
    - Marzipano: <https://www.marzipano.net/>
    - Hugin (spojování snímků do panoramatu, zdarma): <https://hugin.sourceforge.io/>
