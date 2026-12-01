---
icon: custom/vc-numeric-11-box
title: Základy HTML a vizualizace na webu
---

# Základy HTML a vizualizace na webu


[podklady_cviceni11.zip](../assets/cviceni11/podklady_cviceni11.zip){ .md-button .md-button--primary }

!!! warning "&nbsp;<span>Stránku spouštíme přes lokální server</span>"
    Pokud otevřeme `index.html` dvojklikem (adresa začíná `file://`), prohlížeč z&nbsp;bezpečnostních důvodů **nenačte 3D model**. Stránku proto vždy otevřeme přes lokální server:

    - ve VS Code pravým tlačítkem myši na `index.html` → **Open with Live Server** (stránka se otevře na adrese `http://127.0.0.1:5500` a&nbsp;po uložení souboru se sama obnoví),
    - nebo v&nbsp;příkazové řádce ve složce projektu `python -m http.server` a&nbsp;v&nbsp;prohlížeči adresa `http://localhost:8000`.

## Struktura projektu

Ve složce projektu (např. `kostel-web`) vytvoříme tři soubory a&nbsp;složku `assets`, do které rozbalíme obsah složky `assets` z&nbsp;podkladů:

```
kostel-web/
├── index.html      ← obsah stránky (HTML)
├── style.css       ← vzhled (CSS)
├── script.js       ← chování (JavaScript)
└── assets/
    ├── kostel.glb
    ├── kostel_namesti.jpg
    ├── kostel_letecky.jpg
    └── kostel_vez.jpg
```

## Opakování: HTML, CSS a&nbsp;JavaScript

Webová stránka se skládá ze tří vrstev:

| Vrstva | Jazyk | K&nbsp;čemu slouží | Příklad |
|---|---|---|---|
| obsah | **HTML** | struktura a&nbsp;obsah stránky – nadpisy, odstavce, obrázky | `<h1>Kostel</h1>` |
| vzhled | **CSS** | barvy, písmo, rozložení | `h1 { color: green; }` |
| chování | **JavaScript** | reakce na kliknutí, načítání dat, 3D grafika | `button.addEventListener("click", …)` |

### HTML

HTML popisuje obsah pomocí **značek** (tagů). Většina značek je párová (`<p>…</p>`), některé nepárové (`<img>`). Značky mohou mít **atributy**, např. `src`, `alt`, `class` nebo `id`.

| Značka | Význam |
|---|---|
| `<h1>` … `<h6>` | nadpisy (h1 = hlavní nadpis stránky) |
| `<p>` | odstavec |
| `<a href="…">` | odkaz |
| `<img src="…" alt="…">` | obrázek, `alt` = popis pro nevidomé a&nbsp;pro případ, že se obrázek nenačte |
| `<ul>`, `<ol>`, `<li>` | odrážkový / číslovaný seznam a&nbsp;jeho položka |
| `<div>`, `<span>` | obecný blok / obecná část textu (bez významu, slouží pro styly) |
| `<header>`, `<main>`, `<section>`, `<footer>` | sémantické části stránky (záhlaví, hlavní obsah, oddíl, zápatí) |
| `<figure>`, `<figcaption>` | obrázek s&nbsp;popiskem |
| `<button>` | tlačítko |

Kostra každé stránky:

``` html
<!DOCTYPE html>
<html lang="cs">
<head>
    <meta charset="UTF-8">                                                   <!-- kódování (čeština) -->
    <meta name="viewport" content="width=device-width, initial-scale=1.0">  <!-- správné zobrazení na mobilu -->
    <title>Název v záložce prohlížeče</title>
</head>
<body>
    <!-- viditelný obsah stránky -->
</body>
</html>
```

### CSS

CSS přiřazuje vzhled prvkům vybraným pomocí **selektorů**:

``` css
h1 { color: #156570; }            /* všechny nadpisy h1 */
.popisek { font-size: 14px; }     /* prvky s class="popisek" */
#galerie { margin-top: 32px; }    /* prvek s id="galerie" (na stránce jen jednou) */
header p { opacity: 0.8; }        /* odstavce uvnitř záhlaví */
button:hover { background: orange; }  /* tlačítko, nad kterým je myš */
```

Pro rozložení stránky používáme **flexbox** (prvky v&nbsp;řadě nebo ve sloupci) a&nbsp;**grid** (mřížka):

``` css
.rada { display: flex; gap: 8px; }                          /* prvky vedle sebe s mezerou 8 px */
main  { display: grid; grid-template-columns: 2fr 1fr; }    /* dva sloupce v poměru 2 : 1 */
```

Každý prvek je obdélník (**box model**): obsah → `padding` (vnitřní okraj) → `border` (rámeček) → `margin` (vnější okraj).

### JavaScript

JavaScript na stránce nejčastěji **vybere prvek**, **reaguje na událost** a&nbsp;**změní obsah nebo styl**:

``` js
const tlacitko = document.querySelector("#tlacitko");   // výběr prvku podle id
const odstavec = document.querySelector("p");           // první odstavec na stránce

tlacitko.addEventListener("click", () => {              // reakce na kliknutí
    odstavec.textContent = "Text se změnil!";           // změna textu
    odstavec.style.color = "red";                       // změna stylu
});

document.querySelectorAll(".popisek").forEach((prvek) => {   // všechny prvky s třídou
    console.log(prvek.textContent);                          // výpis do konzole (F12)
});
```

!!! tip "&nbsp;<span>Vývojářské nástroje prohlížeče (F12)</span>"
    Klávesou <kbd>F12</kbd> otevřeme vývojářské nástroje. V&nbsp;záložce **Elements** vidíme HTML a&nbsp;CSS každého prvku a&nbsp;můžeme styly zkoušet naživo, v&nbsp;záložce **Console** vidíme chyby skriptu a&nbsp;výpisy z `console.log()`. Když stránka „nefunguje“, díváme se nejdřív do konzole.

### Opakování

Vytvoříme soubor `opakovani.html` a&nbsp;vyzkoušíme si HTML, CSS i&nbsp;JS.

1. Vytvořte stránku s&nbsp;nadpisem, odstavcem textu, obrázkem `assets/kostel_namesti.jpg` a&nbsp;tlačítkem.
2. Pomocí CSS nastavte obrázku šířku 400 px a&nbsp;zaoblené rohy, tlačítku zelené pozadí a&nbsp;bílé písmo.
3. Pomocí JavaScriptu po kliknutí na tlačítko obrázek skryjte, po dalším kliknutí znovu zobrazte.

??? note "&nbsp;<span style="color:#448aff">Řešení opakování</span>"

    ``` html
    <!DOCTYPE html>
    <html lang="cs">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Rozcvička</title>
        <style>
            img { width: 400px; border-radius: 12px; display: block; }
            button { background: #156570; color: white; border: none; padding: 8px 16px; }
        </style>
    </head>
    <body>
        <h1>Kostel sv. Bartoloměje</h1>
        <p>Kostel stojí na náměstí ve Frymburku.</p>
        <img id="foto" src="assets/kostel_namesti.jpg" alt="Kostel z náměstí">
        <button id="tlacitko">Skrýt obrázek</button>

        <script>
            const foto = document.querySelector("#foto");
            const tlacitko = document.querySelector("#tlacitko");

            tlacitko.addEventListener("click", () => {
                foto.hidden = !foto.hidden;
                tlacitko.textContent = foto.hidden ? "Zobrazit obrázek" : "Skrýt obrázek";
            });
        </script>
    </body>
    </html>
    ```

## 3D na webu

3D grafiku vykresluje v&nbsp;prohlížeči grafická karta přes rozhraní **WebGL** (podporují ho všechny současné prohlížeče), novější je **WebGPU**. Psát kód přímo pro WebGL je zdlouhavé a&nbsp;komplikované, proto používáme **knihovny**, které se postarají o&nbsp;scénu, kameru, světla, materiály i&nbsp;ovládání prohlížečky.

Formátem 3D modelů pro web je **glTF** (`.gltf` + soubory, nebo jeden binární soubor `.glb`). Obsahuje geometrii, materiály (PBR), textury i&nbsp;animace a&nbsp;je navržený tak, aby se načítal rychle. Do glTF exportují zpravidla všechny 3D modelovací programy (SketchUp, Blender i&nbsp;Qgis2threejs).

### Přehled knihoven

| Knihovna | Typ | Hodí se pro | Náročnost |
|---|---|---|---|
| [model-viewer](https://modelviewer.dev/) | webová komponenta (HTML značka) | zobrazení jednoho modelu, popisky, AR na mobilu | nízká |
| [Three.js](https://threejs.org/) | 3D knihovna | vlastní scény, geodata, efekty, většina ostatních knihoven je z&nbsp;ní odvozená | střední |
| [Babylon.js](https://www.babylonjs.com/) | 3D engine | náročné scény, hry, fyzika, WebXR | střední |
| [A-Frame](https://aframe.io/) | framework nad Three.js | VR a&nbsp;AR scény zapsané HTML značkami | nízká |
| [CesiumJS](https://cesium.com/platform/cesiumjs/) | 3D glóbus | geodata na glóbu, terén, 3D Tiles, mračna bodů | střední |
| [Potree](https://github.com/potree/potree) | prohlížeč mračen bodů | mračna bodů z&nbsp;laserového skenování | střední |
| [Photo Sphere Viewer](https://photo-sphere-viewer.js.org/) | prohlížeč panoramat | panoramatické snímky, virtuální prohlídky | nízká |
| [MindAR](https://hiukim.github.io/mind-ar-js-doc/) | AR knihovna | rozšířená realita nad obrázkem (mapa, plakát) s&nbsp;A-Frame nebo Three.js | střední |

!!! note "&nbsp;<span>Rozšířená realita na webu</span>"
    - **WebXR** je rozhraní prohlížeče pro VR a&nbsp;AR. AR (detekce rovin, umístění modelu do prostoru) funguje na Androidu; na iOS AR přes WebXR nepodporuje.
    - **model-viewer**: na Androidu použije WebXR nebo aplikaci Scene Viewer, na iPhonu AR Quick Look.
    - **AR nad obrázkem** (mapa, plakát) umí např. MindAR nebo AR.js.
    - Komerční platforma **8th Wall** ukončila hostované služby, její engine je dostupný jako open source na [8thwall.org](https://8thwall.org/).

### model-viewer

`<model-viewer>` je webová komponenta od Googlu. Model vložíme do stránky podobně jako obrázek, jedinou značkou:

``` html
<script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js"></script>

<model-viewer src="model.glb" alt="Popis modelu" camera-controls auto-rotate ar></model-viewer>
```

| Atribut | Význam |
|---|---|
| `src` | cesta k&nbsp;modelu `.glb` / `.gltf` |
| `alt` | textový popis modelu (přístupnost) |
| `camera-controls` | otáčení, posun a&nbsp;zoom myší nebo prsty |
| `auto-rotate` | automatické otáčení modelu |
| `camera-orbit` | výchozí poloha kamery: azimut, sklon, vzdálenost (např. `35deg 75deg auto`) |
| `shadow-intensity`, `exposure` | stín pod modelem, jas scény |
| `ar` | tlačítko pro zobrazení v&nbsp;rozšířené realitě na mobilu |

Dokumentace a&nbsp;interaktivní ukázky: [modelviewer.dev/examples](https://modelviewer.dev/examples/loading/).

## Úloha – stránka s 3D modelem kostela

### 1) Struktura stránky (HTML)

V&nbsp;souboru `index.html` vytvoříme kostru stránky: hlavní nadpis, podnadpis a&nbsp;dvě části (3D model a&nbsp;historie) s&nbsp;nadpisy `h2`. Zatím bez stylů a&nbsp;bez modelu.

``` html
<!DOCTYPE html>
<html lang="cs">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kostel sv. Bartoloměje ve Frymburku</title>
</head>
<body>

    <h1>Kostel sv. Bartoloměje</h1>
    <p>Frymburk, okres Český Krumlov</p>

    <h2>3D model</h2>
    <p>Sem později vložíme 3D model.</p>

    <h2>Historie</h2>
    <p>Kostel sv. Bartoloměje je hlavní dominantou Frymburku.</p>

</body>
</html>
```

Stránku otevřeme přes **Live Server**. Uvidíme jen neformátovaný text.

<figure markdown>
![](../assets/cviceni11/krok1.png){ width="700" }
    <figcaption>Stránka bez stylů</figcaption>
</figure>

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 1) Struktura stránky</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Kostel sv. Bartoloměje ve Frymburku</title>
        </head>
        <body>

            <h1>Kostel sv. Bartoloměje</h1>
            <p>Frymburk, okres Český Krumlov</p>

            <h2>3D model</h2>
            <p>Sem později vložíme 3D model.</p>

            <h2>Historie</h2>
            <p>Kostel sv. Bartoloměje je hlavní dominantou Frymburku.</p>

        </body>
        </html>
        ```


### 2) Vzhled stránky (CSS)

Vytvoříme soubor `style.css` a&nbsp;připojíme ho v&nbsp;hlavičce stránky:

``` html
<!-- Připojení stylu -->
<link rel="stylesheet" href="style.css">
```

Vzhled bude úplně jednoduchý: obsah v&nbsp;jednom sloupci uprostřed okna (nejvýše 900 px široký), bezpatkové písmo a&nbsp;nadpisy v&nbsp;barvě katedry. `margin: 0 auto` vycentruje stránku, `padding` nechá mezeru u&nbsp;okrajů na mobilu.

``` css
/* Celá stránka: jeden sloupec uprostřed */
body {
    max-width: 900px;
    margin: 0 auto;
    padding: 0 16px;
    font-family: Arial, sans-serif;
    line-height: 1.5;
}

h1, h2 {
    color: #156570;
}
```

<figure markdown>
![](../assets/cviceni11/krok2.png){ width="700" }
    <figcaption>Stránka se základními styly</figcaption>
</figure>

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 2) Vzhled stránky</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Kostel sv. Bartoloměje ve Frymburku</title>

            <!-- Připojení stylu -->
            <link rel="stylesheet" href="style.css">
        </head>
        <body>

            <h1>Kostel sv. Bartoloměje</h1>
            <p>Frymburk, okres Český Krumlov</p>

            <h2>3D model</h2>
            <p>Sem později vložíme 3D model.</p>

            <h2>Historie</h2>
            <p>Kostel sv. Bartoloměje je hlavní dominantou Frymburku.</p>

        </body>
        </html>
        ```

    === "style.css"

        ``` css
        /* Celá stránka: jeden sloupec uprostřed */
        body {
            max-width: 900px;
            margin: 0 auto;
            padding: 0 16px;
            font-family: Arial, sans-serif;
            line-height: 1.5;
        }

        h1, h2 {
            color: #156570;
        }
        ```


### 3) Připojení model-vieweru a&nbsp;zobrazení modelu

Do hlavičky připojíme knihovnu **model-viewer** (z [Quick Startu](https://modelviewer.dev/) na její stránce):

``` html
<!-- Připojení knihovny model-viewer -->
<script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js"></script>
```

Odstavec „Sem později vložíme 3D model.“ nahradíme značkou `<model-viewer>` s&nbsp;cestou k&nbsp;modelu `assets/kostel.glb`:

``` html
<model-viewer id="kostel"
    src="assets/kostel.glb"
    alt="3D model kostela sv. Bartoloměje ve Frymburku"
    camera-controls
    auto-rotate
    shadow-intensity="1"
    camera-orbit="35deg 75deg auto">
</model-viewer>
```

Bez nastavené výšky by byl prohlížeč malý, proto do `style.css` doplníme:

``` css
/* Okno s 3D modelem */
model-viewer {
    width: 100%;
    height: 500px;
    background-color: #eeeeee;
}
```

<figure markdown>
![](../assets/cviceni11/krok3.png){ width="700" }
    <figcaption>Interaktivní 3D model ve stránce</figcaption>
</figure>

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 3) Připojení model-vieweru</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Kostel sv. Bartoloměje ve Frymburku</title>

            <!-- Připojení stylu -->
            <link rel="stylesheet" href="style.css">

            <!-- Připojení knihovny model-viewer -->
            <script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js"></script>
        </head>
        <body>

            <h1>Kostel sv. Bartoloměje</h1>
            <p>Frymburk, okres Český Krumlov</p>

            <h2>3D model</h2>
            <model-viewer id="kostel"
                src="assets/kostel.glb"
                alt="3D model kostela sv. Bartoloměje ve Frymburku"
                camera-controls
                auto-rotate
                shadow-intensity="1"
                camera-orbit="35deg 75deg auto">
            </model-viewer>

            <h2>Historie</h2>
            <p>Kostel sv. Bartoloměje je hlavní dominantou Frymburku.</p>

        </body>
        </html>
        ```

    === "style.css"

        ``` css
        /* Celá stránka: jeden sloupec uprostřed */
        body {
            max-width: 900px;
            margin: 0 auto;
            padding: 0 16px;
            font-family: Arial, sans-serif;
            line-height: 1.5;
        }

        h1, h2 {
            color: #156570;
        }

        /* Okno s 3D modelem */
        model-viewer {
            width: 100%;
            height: 500px;
            background-color: #eeeeee;
        }
        ```


### 4) Popisky v&nbsp;modelu

Popisky (v&nbsp;model-vieweru **hotspoty**) jsou běžná tlačítka vložená **dovnitř** značky `<model-viewer>`. Atribut `slot` musí začínat `hotspot-` a `data-position` určuje polohu v&nbsp;souřadnicích modelu (pořadí *x y z*, osa *y* míří nahoru). Hodnoty zapisujeme **s&nbsp;jednotkou** `m` – stejný zápis později použijeme i&nbsp;pro natočení kamery a&nbsp;bez jednotek by ho model-viewer nepřijal.

``` html
<!-- Popisky (hotspoty): poloha v metrech v souřadnicích modelu -->
<button class="popisek" slot="hotspot-vez" data-position="5.7m 36.7m -4.5m">Věž</button>
<button class="popisek" slot="hotspot-presbytar" data-position="11.9m 16.8m 9.6m">Presbytář</button>
<button class="popisek" slot="hotspot-lod" data-position="-9.7m 19.5m -0.6m">Loď</button>
```

**Jak zjistit souřadnice bodu?** Vytvoříme `script.js`, připojíme ho na konec `<body>` a&nbsp;necháme si po kliknutí do modelu vypsat souřadnice do konzole (<kbd>F12</kbd> → Console). Vypsaný text (souřadnice zaokrouhlené na centimetry) pak zkopírujeme do atributu `data-position`.

``` js
const model = document.querySelector("#kostel");

// Pomocník pro popisky: po kliknutí do modelu vypíše do konzole souřadnice bodu.
// Konzoli otevřeme klávesou F12 (záložka Console).
model.addEventListener("click", (udalost) => {
    const bod = model.positionAndNormalFromPoint(udalost.clientX, udalost.clientY);
    if (bod) {
        const p = bod.position;
        console.log(`data-position="${p.x.toFixed(2)}m ${p.y.toFixed(2)}m ${p.z.toFixed(2)}m"`);
    }
});
```

``` html
<!-- Skript (na konci stránky, až jsou všechny prvky načtené) -->
<script src="script.js"></script>
```

Popisky dostanou bílé pozadí a&nbsp;tenký rámeček, aby byly na modelu vidět:

``` css
/* Popisky v modelu */
.popisek {
    background-color: white;
    border: 1px solid #156570;
    border-radius: 4px;
    padding: 2px 6px;
    cursor: pointer;
}
```

<figure markdown>
![](../assets/cviceni11/krok4.png){ width="700" }
    <figcaption>Popisky na věži, presbytáři a&nbsp;lodi kostela</figcaption>
</figure>

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 4) Popisky v modelu</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Kostel sv. Bartoloměje ve Frymburku</title>

            <!-- Připojení stylu -->
            <link rel="stylesheet" href="style.css">

            <!-- Připojení knihovny model-viewer -->
            <script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js"></script>
        </head>
        <body>

            <h1>Kostel sv. Bartoloměje</h1>
            <p>Frymburk, okres Český Krumlov</p>

            <h2>3D model</h2>
            <model-viewer id="kostel"
                src="assets/kostel.glb"
                alt="3D model kostela sv. Bartoloměje ve Frymburku"
                camera-controls
                auto-rotate
                shadow-intensity="1"
                camera-orbit="35deg 75deg auto">

                <!-- Popisky (hotspoty): poloha v metrech v souřadnicích modelu -->
                <button class="popisek" slot="hotspot-vez" data-position="5.7m 36.7m -4.5m">Věž</button>
                <button class="popisek" slot="hotspot-presbytar" data-position="11.9m 16.8m 9.6m">Presbytář</button>
                <button class="popisek" slot="hotspot-lod" data-position="-9.7m 19.5m -0.6m">Loď</button>
            </model-viewer>

            <h2>Historie</h2>
            <p>Kostel sv. Bartoloměje je hlavní dominantou Frymburku.</p>

            <!-- Skript (na konci stránky, až jsou všechny prvky načtené) -->
            <script src="script.js"></script>

        </body>
        </html>
        ```

    === "style.css"

        ``` css
        /* Celá stránka: jeden sloupec uprostřed */
        body {
            max-width: 900px;
            margin: 0 auto;
            padding: 0 16px;
            font-family: Arial, sans-serif;
            line-height: 1.5;
        }

        h1, h2 {
            color: #156570;
        }

        /* Okno s 3D modelem */
        model-viewer {
            width: 100%;
            height: 500px;
            background-color: #eeeeee;
        }

        /* Popisky v modelu */
        .popisek {
            background-color: white;
            border: 1px solid #156570;
            border-radius: 4px;
            padding: 2px 6px;
            cursor: pointer;
        }
        ```

    === "script.js"

        ``` js
        const model = document.querySelector("#kostel");

        // Pomocník pro popisky: po kliknutí do modelu vypíše do konzole souřadnice bodu.
        // Konzoli otevřeme klávesou F12 (záložka Console).
        model.addEventListener("click", (udalost) => {
            const bod = model.positionAndNormalFromPoint(udalost.clientX, udalost.clientY);
            if (bod) {
                const p = bod.position;
                console.log(`data-position="${p.x.toFixed(2)}m ${p.y.toFixed(2)}m ${p.z.toFixed(2)}m"`);
            }
        });
        ```


### 5) Obrázky a&nbsp;historie stavby

Do části *Historie* doplníme delší text, **časovou osu** jako obyčejný odrážkový seznam `<ul>` a&nbsp;zdroj. Pod ni přidáme nadpis *Obrázky* a&nbsp;tři obrázky. V&nbsp;CSS jim nastavíme šířku 280 px – na počítači se vejdou vedle sebe, na mobilu se díky `max-width: 100%` zúží a&nbsp;seřadí pod sebe.

``` html
<ul>
    <li><b>1277</b> – postavení kostela</li>
    <li><b>1530</b> – pozdně gotická přestavba</li>
    <li><b>1649–1652</b> – opravy po útoku švédských vojsk za třicetileté války</li>
    <li><b>1870</b> – přestavba věže</li>
    <li><b>1959</b> – dokončení Lipenské nádrže, Frymburk leží na jejím břehu</li>
</ul>
<p>Zdroj: Wikipedie, heslo Frymburk</p>

<h2>Obrázky</h2>
<img src="assets/kostel_namesti.jpg" alt="Kostel z náměstí">
<img src="assets/kostel_letecky.jpg" alt="Letecký pohled na kostel od jihozápadu">
<img src="assets/kostel_vez.jpg" alt="Věž kostela">
```

``` css
/* Obrázky vedle sebe, na mobilu pod sebou */
img {
    width: 280px;
    max-width: 100%;
}
```

!!! note "&nbsp;<span>Údaje o historii a zdroje</span>"
    Údaje v&nbsp;časové ose jsou převzaté z&nbsp;Wikipedie. Na vlastní stránce vždy uvádíme **zdroj** textu i&nbsp;obrázků a&nbsp;u&nbsp;obrázků z&nbsp;cizích zdrojů kontrolujeme **licenci**. Obrázky v&nbsp;podkladech jsou rendery 3D modelu Frymburku.

<figure markdown>
![](../assets/cviceni11/krok5.png){ width="700" }
    <figcaption>Historie s&nbsp;časovou osou a&nbsp;obrázky</figcaption>
</figure>

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 5) Obrázky a historie stavby</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Kostel sv. Bartoloměje ve Frymburku</title>

            <!-- Připojení stylu -->
            <link rel="stylesheet" href="style.css">

            <!-- Připojení knihovny model-viewer -->
            <script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js"></script>
        </head>
        <body>

            <h1>Kostel sv. Bartoloměje</h1>
            <p>Frymburk, okres Český Krumlov</p>

            <h2>3D model</h2>
            <model-viewer id="kostel"
                src="assets/kostel.glb"
                alt="3D model kostela sv. Bartoloměje ve Frymburku"
                camera-controls
                auto-rotate
                shadow-intensity="1"
                camera-orbit="35deg 75deg auto">

                <!-- Popisky (hotspoty): poloha v metrech v souřadnicích modelu -->
                <button class="popisek" slot="hotspot-vez" data-position="5.7m 36.7m -4.5m">Věž</button>
                <button class="popisek" slot="hotspot-presbytar" data-position="11.9m 16.8m 9.6m">Presbytář</button>
                <button class="popisek" slot="hotspot-lod" data-position="-9.7m 19.5m -0.6m">Loď</button>
            </model-viewer>

            <h2>Historie</h2>
            <p>Kostel sv. Bartoloměje je hlavní dominantou Frymburku. Stojí na náměstí nad Lipenskou nádrží.
               Původně gotická stavba prošla několika přestavbami, interiér kostela je barokní.</p>

            <ul>
                <li><b>1277</b> – postavení kostela</li>
                <li><b>1530</b> – pozdně gotická přestavba</li>
                <li><b>1649–1652</b> – opravy po útoku švédských vojsk za třicetileté války</li>
                <li><b>1870</b> – přestavba věže</li>
                <li><b>1959</b> – dokončení Lipenské nádrže, Frymburk leží na jejím břehu</li>
            </ul>
            <p>Zdroj: Wikipedie, heslo Frymburk</p>

            <h2>Obrázky</h2>
            <img src="assets/kostel_namesti.jpg" alt="Kostel z náměstí">
            <img src="assets/kostel_letecky.jpg" alt="Letecký pohled na kostel od jihozápadu">
            <img src="assets/kostel_vez.jpg" alt="Věž kostela">

            <!-- Skript (na konci stránky, až jsou všechny prvky načtené) -->
            <script src="script.js"></script>

        </body>
        </html>
        ```

    === "style.css"

        ``` css
        /* Celá stránka: jeden sloupec uprostřed */
        body {
            max-width: 900px;
            margin: 0 auto;
            padding: 0 16px;
            font-family: Arial, sans-serif;
            line-height: 1.5;
        }

        h1, h2 {
            color: #156570;
        }

        /* Okno s 3D modelem */
        model-viewer {
            width: 100%;
            height: 500px;
            background-color: #eeeeee;
        }

        /* Popisky v modelu */
        .popisek {
            background-color: white;
            border: 1px solid #156570;
            border-radius: 4px;
            padding: 2px 6px;
            cursor: pointer;
        }

        /* Obrázky vedle sebe, na mobilu pod sebou */
        img {
            width: 280px;
            max-width: 100%;
        }
        ```

    === "script.js"

        ``` js
        const model = document.querySelector("#kostel");

        // Pomocník pro popisky: po kliknutí do modelu vypíše do konzole souřadnice bodu.
        // Konzoli otevřeme klávesou F12 (záložka Console).
        model.addEventListener("click", (udalost) => {
            const bod = model.positionAndNormalFromPoint(udalost.clientX, udalost.clientY);
            if (bod) {
                const p = bod.position;
                console.log(`data-position="${p.x.toFixed(2)}m ${p.y.toFixed(2)}m ${p.z.toFixed(2)}m"`);
            }
        });
        ```


### 6) Interaktivita v&nbsp;JavaScriptu

Stránku oživíme třemi funkcemi:

1. **Kliknutí na popisek** vypíše pod model text uložený v&nbsp;atributu `data-info` a&nbsp;kamera se zaměří na popisek (`cameraTarget`).
2. **Tlačítka pohledů** nastaví kameru do přednastavené polohy (`cameraOrbit`, `cameraTarget`) – hodnoty máme uložené v&nbsp;atributech `data-orbit` a `data-target` tlačítek.
3. **Tlačítko otáčení** zapne a&nbsp;vypne automatické otáčení (`autoRotate`).

Popiskům doplníme atribut `data-info` s&nbsp;textem a&nbsp;pod model přidáme tlačítka a&nbsp;odstavec `#info`, do kterého se bude vypisovat text popisku:

``` html
<button class="popisek" slot="hotspot-vez" data-position="5.7m 36.7m -4.5m"
        data-info="Věž byla přestavěna roku 1870. Je nejvyšším bodem kostela i celého náměstí.">Věž</button>
```

``` html
<!-- Tlačítka pro přednastavené pohledy a otáčení -->
<p>
    <button class="pohled" data-orbit="35deg 75deg auto" data-target="auto auto auto">Celek</button>
    <button class="pohled" data-orbit="20deg 70deg 35m" data-target="5.7m 30m -4.5m">Věž</button>
    <button class="pohled" data-orbit="0deg 25deg auto" data-target="auto auto auto">Shora</button>
    <button id="otaceni">Zastavit otáčení</button>
</p>

<!-- Sem se vypíše text popisku, na který uživatel klikne -->
<p id="info">Klikněte na popisek v modelu.</p>
```

Celý skript `script.js`:

``` js
const model = document.querySelector("#kostel");
const info = document.querySelector("#info");

// 1) Kliknutí na popisek: text pod model a přiblížení k popisku
document.querySelectorAll(".popisek").forEach((popisek) => {
    popisek.addEventListener("click", () => {
        info.textContent = popisek.textContent + ": " + popisek.dataset.info;
        model.cameraTarget = popisek.dataset.position;   // kamera se zaměří na popisek
    });
});

// 2) Tlačítka s přednastavenými pohledy
document.querySelectorAll(".pohled").forEach((tlacitko) => {
    tlacitko.addEventListener("click", () => {
        model.cameraOrbit = tlacitko.dataset.orbit;
        model.cameraTarget = tlacitko.dataset.target;
    });
});

// 3) Zapnutí a vypnutí automatického otáčení
const otaceni = document.querySelector("#otaceni");

otaceni.addEventListener("click", () => {
    model.autoRotate = !model.autoRotate;
    otaceni.textContent = model.autoRotate ? "Zastavit otáčení" : "Spustit otáčení";
});

// 4) Pomocník pro popisky: po kliknutí do modelu vypíše do konzole souřadnice bodu.
// Konzoli otevřeme klávesou F12 (záložka Console).
model.addEventListener("click", (udalost) => {
    const bod = model.positionAndNormalFromPoint(udalost.clientX, udalost.clientY);
    if (bod) {
        const p = bod.position;
        console.log(`data-position="${p.x.toFixed(2)}m ${p.y.toFixed(2)}m ${p.z.toFixed(2)}m"`);
    }
});
```

<figure markdown>
![](../assets/cviceni11/krok6.png){ width="700" }
    <figcaption>Po kliknutí na popisek Věž se pod modelem zobrazí jeho text</figcaption>
</figure>

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 6) Interaktivita v JavaScriptu</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Kostel sv. Bartoloměje ve Frymburku</title>

            <!-- Připojení stylu -->
            <link rel="stylesheet" href="style.css">

            <!-- Připojení knihovny model-viewer -->
            <script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js"></script>
        </head>
        <body>

            <h1>Kostel sv. Bartoloměje</h1>
            <p>Frymburk, okres Český Krumlov</p>

            <h2>3D model</h2>
            <model-viewer id="kostel"
                src="assets/kostel.glb"
                alt="3D model kostela sv. Bartoloměje ve Frymburku"
                camera-controls
                auto-rotate
                shadow-intensity="1"
                camera-orbit="35deg 75deg auto">

                <!-- Popisky (hotspoty): poloha v metrech v souřadnicích modelu -->
                <button class="popisek" slot="hotspot-vez" data-position="5.7m 36.7m -4.5m"
                        data-info="Věž byla přestavěna roku 1870. Je nejvyšším bodem kostela i celého náměstí.">Věž</button>
                <button class="popisek" slot="hotspot-presbytar" data-position="11.9m 16.8m 9.6m"
                        data-info="Presbytář je východní část kostela s hlavním oltářem.">Presbytář</button>
                <button class="popisek" slot="hotspot-lod" data-position="-9.7m 19.5m -0.6m"
                        data-info="Loď je hlavní prostor kostela pro věřící.">Loď</button>
            </model-viewer>

            <!-- Tlačítka pro přednastavené pohledy a otáčení -->
            <p>
                <button class="pohled" data-orbit="35deg 75deg auto" data-target="auto auto auto">Celek</button>
                <button class="pohled" data-orbit="20deg 70deg 35m" data-target="5.7m 30m -4.5m">Věž</button>
                <button class="pohled" data-orbit="0deg 25deg auto" data-target="auto auto auto">Shora</button>
                <button id="otaceni">Zastavit otáčení</button>
            </p>

            <!-- Sem se vypíše text popisku, na který uživatel klikne -->
            <p id="info">Klikněte na popisek v modelu.</p>

            <h2>Historie</h2>
            <p>Kostel sv. Bartoloměje je hlavní dominantou Frymburku. Stojí na náměstí nad Lipenskou nádrží.
               Původně gotická stavba prošla několika přestavbami, interiér kostela je barokní.</p>

            <ul>
                <li><b>1277</b> – postavení kostela</li>
                <li><b>1530</b> – pozdně gotická přestavba</li>
                <li><b>1649–1652</b> – opravy po útoku švédských vojsk za třicetileté války</li>
                <li><b>1870</b> – přestavba věže</li>
                <li><b>1959</b> – dokončení Lipenské nádrže, Frymburk leží na jejím břehu</li>
            </ul>
            <p>Zdroj: Wikipedie, heslo Frymburk</p>

            <h2>Obrázky</h2>
            <img src="assets/kostel_namesti.jpg" alt="Kostel z náměstí">
            <img src="assets/kostel_letecky.jpg" alt="Letecký pohled na kostel od jihozápadu">
            <img src="assets/kostel_vez.jpg" alt="Věž kostela">

            <!-- Skript (na konci stránky, až jsou všechny prvky načtené) -->
            <script src="script.js"></script>

        </body>
        </html>
        ```

    === "style.css"

        ``` css
        /* Celá stránka: jeden sloupec uprostřed */
        body {
            max-width: 900px;
            margin: 0 auto;
            padding: 0 16px;
            font-family: Arial, sans-serif;
            line-height: 1.5;
        }

        h1, h2 {
            color: #156570;
        }

        /* Okno s 3D modelem */
        model-viewer {
            width: 100%;
            height: 500px;
            background-color: #eeeeee;
        }

        /* Popisky v modelu */
        .popisek {
            background-color: white;
            border: 1px solid #156570;
            border-radius: 4px;
            padding: 2px 6px;
            cursor: pointer;
        }

        /* Obrázky vedle sebe, na mobilu pod sebou */
        img {
            width: 280px;
            max-width: 100%;
        }
        ```

    === "script.js"

        ``` js
        const model = document.querySelector("#kostel");
        const info = document.querySelector("#info");

        // 1) Kliknutí na popisek: text pod model a přiblížení k popisku
        document.querySelectorAll(".popisek").forEach((popisek) => {
            popisek.addEventListener("click", () => {
                info.textContent = popisek.textContent + ": " + popisek.dataset.info;
                model.cameraTarget = popisek.dataset.position;   // kamera se zaměří na popisek
            });
        });

        // 2) Tlačítka s přednastavenými pohledy
        document.querySelectorAll(".pohled").forEach((tlacitko) => {
            tlacitko.addEventListener("click", () => {
                model.cameraOrbit = tlacitko.dataset.orbit;
                model.cameraTarget = tlacitko.dataset.target;
            });
        });

        // 3) Zapnutí a vypnutí automatického otáčení
        const otaceni = document.querySelector("#otaceni");

        otaceni.addEventListener("click", () => {
            model.autoRotate = !model.autoRotate;
            otaceni.textContent = model.autoRotate ? "Zastavit otáčení" : "Spustit otáčení";
        });

        // 4) Pomocník pro popisky: po kliknutí do modelu vypíše do konzole souřadnice bodu.
        // Konzoli otevřeme klávesou F12 (záložka Console).
        model.addEventListener("click", (udalost) => {
            const bod = model.positionAndNormalFromPoint(udalost.clientX, udalost.clientY);
            if (bod) {
                const p = bod.position;
                console.log(`data-position="${p.x.toFixed(2)}m ${p.y.toFixed(2)}m ${p.z.toFixed(2)}m"`);
            }
        });
        ```


### 7) Rozšířená realita

Zobrazení v&nbsp;AR zapneme atributem `ar`. Atribut `ar-modes` určuje pořadí technologií – **WebXR** a&nbsp;**Scene Viewer** (Android), **Quick Look** (iPhone, model si model-viewer převede sám). Na mobilu s&nbsp;podporou AR se pak v&nbsp;pravém dolním rohu modelu objeví tlačítko pro zobrazení v&nbsp;AR, na počítači se nezobrazí.

``` html
camera-orbit="35deg 75deg auto"
ar
ar-modes="webxr scene-viewer quick-look">
```

!!! tip "&nbsp;<span>Model v AR ve skutečné velikosti</span>"
    Model se v&nbsp;AR zobrazí ve **skutečné velikosti** (kostel vysoký asi 45 m), na stole ho ale můžeme prsty zmenšit. Pokud chceme model jen jako maketu, nastavíme `ar-scale="fixed"` a&nbsp;model předem zmenšíme.

AR vyzkoušíme až po publikaci – mobil potřebuje stránku na adrese **https**.

<figure markdown>
![](../assets/cviceni11/krok7.png){ width="700" }
    <figcaption>Hotová stránka</figcaption>
</figure>

??? note "&nbsp;<span style="color:#448aff">Stav kódu po dokončení kroku 7) Rozšířená realita</span>"

    === "index.html"

        ``` html
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Kostel sv. Bartoloměje ve Frymburku</title>

            <!-- Připojení stylu -->
            <link rel="stylesheet" href="style.css">

            <!-- Připojení knihovny model-viewer -->
            <script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js"></script>
        </head>
        <body>

            <h1>Kostel sv. Bartoloměje</h1>
            <p>Frymburk, okres Český Krumlov</p>

            <h2>3D model</h2>
            <model-viewer id="kostel"
                src="assets/kostel.glb"
                alt="3D model kostela sv. Bartoloměje ve Frymburku"
                camera-controls
                auto-rotate
                shadow-intensity="1"
                camera-orbit="35deg 75deg auto"
                ar
                ar-modes="webxr scene-viewer quick-look">

                <!-- Popisky (hotspoty): poloha v metrech v souřadnicích modelu -->
                <button class="popisek" slot="hotspot-vez" data-position="5.7m 36.7m -4.5m"
                        data-info="Věž byla přestavěna roku 1870. Je nejvyšším bodem kostela i celého náměstí.">Věž</button>
                <button class="popisek" slot="hotspot-presbytar" data-position="11.9m 16.8m 9.6m"
                        data-info="Presbytář je východní část kostela s hlavním oltářem.">Presbytář</button>
                <button class="popisek" slot="hotspot-lod" data-position="-9.7m 19.5m -0.6m"
                        data-info="Loď je hlavní prostor kostela pro věřící.">Loď</button>
            </model-viewer>

            <!-- Tlačítka pro přednastavené pohledy a otáčení -->
            <p>
                <button class="pohled" data-orbit="35deg 75deg auto" data-target="auto auto auto">Celek</button>
                <button class="pohled" data-orbit="20deg 70deg 35m" data-target="5.7m 30m -4.5m">Věž</button>
                <button class="pohled" data-orbit="0deg 25deg auto" data-target="auto auto auto">Shora</button>
                <button id="otaceni">Zastavit otáčení</button>
            </p>

            <!-- Sem se vypíše text popisku, na který uživatel klikne -->
            <p id="info">Klikněte na popisek v modelu.</p>

            <h2>Historie</h2>
            <p>Kostel sv. Bartoloměje je hlavní dominantou Frymburku. Stojí na náměstí nad Lipenskou nádrží.
               Původně gotická stavba prošla několika přestavbami, interiér kostela je barokní.</p>

            <ul>
                <li><b>1277</b> – postavení kostela</li>
                <li><b>1530</b> – pozdně gotická přestavba</li>
                <li><b>1649–1652</b> – opravy po útoku švédských vojsk za třicetileté války</li>
                <li><b>1870</b> – přestavba věže</li>
                <li><b>1959</b> – dokončení Lipenské nádrže, Frymburk leží na jejím břehu</li>
            </ul>
            <p>Zdroj: Wikipedie, heslo Frymburk</p>

            <h2>Obrázky</h2>
            <img src="assets/kostel_namesti.jpg" alt="Kostel z náměstí">
            <img src="assets/kostel_letecky.jpg" alt="Letecký pohled na kostel od jihozápadu">
            <img src="assets/kostel_vez.jpg" alt="Věž kostela">

            <!-- Skript (na konci stránky, až jsou všechny prvky načtené) -->
            <script src="script.js"></script>

        </body>
        </html>
        ```

    === "style.css"

        ``` css
        /* Celá stránka: jeden sloupec uprostřed */
        body {
            max-width: 900px;
            margin: 0 auto;
            padding: 0 16px;
            font-family: Arial, sans-serif;
            line-height: 1.5;
        }

        h1, h2 {
            color: #156570;
        }

        /* Okno s 3D modelem */
        model-viewer {
            width: 100%;
            height: 500px;
            background-color: #eeeeee;
        }

        /* Popisky v modelu */
        .popisek {
            background-color: white;
            border: 1px solid #156570;
            border-radius: 4px;
            padding: 2px 6px;
            cursor: pointer;
        }

        /* Obrázky vedle sebe, na mobilu pod sebou */
        img {
            width: 280px;
            max-width: 100%;
        }
        ```

    === "script.js"

        ``` js
        const model = document.querySelector("#kostel");
        const info = document.querySelector("#info");

        // 1) Kliknutí na popisek: text pod model a přiblížení k popisku
        document.querySelectorAll(".popisek").forEach((popisek) => {
            popisek.addEventListener("click", () => {
                info.textContent = popisek.textContent + ": " + popisek.dataset.info;
                model.cameraTarget = popisek.dataset.position;   // kamera se zaměří na popisek
            });
        });

        // 2) Tlačítka s přednastavenými pohledy
        document.querySelectorAll(".pohled").forEach((tlacitko) => {
            tlacitko.addEventListener("click", () => {
                model.cameraOrbit = tlacitko.dataset.orbit;
                model.cameraTarget = tlacitko.dataset.target;
            });
        });

        // 3) Zapnutí a vypnutí automatického otáčení
        const otaceni = document.querySelector("#otaceni");

        otaceni.addEventListener("click", () => {
            model.autoRotate = !model.autoRotate;
            otaceni.textContent = model.autoRotate ? "Zastavit otáčení" : "Spustit otáčení";
        });

        // 4) Pomocník pro popisky: po kliknutí do modelu vypíše do konzole souřadnice bodu.
        // Konzoli otevřeme klávesou F12 (záložka Console).
        model.addEventListener("click", (udalost) => {
            const bod = model.positionAndNormalFromPoint(udalost.clientX, udalost.clientY);
            if (bod) {
                const p = bod.position;
                console.log(`data-position="${p.x.toFixed(2)}m ${p.y.toFixed(2)}m ${p.z.toFixed(2)}m"`);
            }
        });
        ```


## Publikace na GitHub Pages

1. Na [github.com](https://github.com/) vytvoříme nový repozitář (**New repository**), např. `kostel-web`, s&nbsp;viditelností **Public**.
2. Na stránce repozitáře **Add file → Upload files** a&nbsp;přetáhneme celý obsah složky projektu (`index.html`, `style.css`, `script.js` a&nbsp;složku `assets`). Potvrdíme **Commit changes**.
3. **Settings → Pages** → *Source* **Deploy from a&nbsp;branch**, *Branch* **main** a&nbsp;složka **/ (root)** → **Save**.
4. Po chvíli bude stránka na adrese `https://<uživatel>.github.io/kostel-web/`. Otevřeme ji na mobilu a&nbsp;vyzkoušíme tlačítko pro zobrazení v&nbsp;AR.

!!! tip "&nbsp;<span>Velké soubory</span>"
    GitHub přes webové rozhraní přijme soubory do 25 MB, v&nbsp;repozitáři pak do 100 MB. Model pro web by ale měl mít jednotky MB – velký model se na mobilu načítá dlouho.

## Bonus: stejný model v&nbsp;Three.js

Pro srovnání vykreslíme stejný model knihovnou **Three.js**. Uvidíme, co všechno za nás model-viewer dělá: scénu, kameru, světla, ovládání i&nbsp;vykreslování musíme nastavit sami. Kód uložíme do souboru `threejs.html` ve složce projektu (vedle `index.html`) a&nbsp;otevřeme ho opět přes Live Server.

``` html
<!DOCTYPE html>
<html lang="cs">
<head>
    <meta charset="UTF-8">
    <title>Kostel v Three.js</title>
    <style> body { margin: 0; } </style>
    <script type="importmap">
        {
            "imports": {
                "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
                "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"
            }
        }
    </script>
</head>
<body>
    <script type="module">
        import * as THREE from "three";
        import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
        import { OrbitControls } from "three/addons/controls/OrbitControls.js";

        // Scéna, kamera a vykreslovač
        const scena = new THREE.Scene();
        scena.background = new THREE.Color("#dfe9ec");
        const kamera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 1000);
        kamera.position.set(60, 40, 60);
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(innerWidth, innerHeight);
        document.body.appendChild(renderer.domElement);

        // Světla
        scena.add(new THREE.HemisphereLight("#ffffff", "#8a8a7a", 2));
        const slunce = new THREE.DirectionalLight("#ffffff", 2);
        slunce.position.set(50, 80, 30);
        scena.add(slunce);

        // Ovládání myší kolem středu kostela
        const ovladani = new OrbitControls(kamera, renderer.domElement);
        ovladani.target.set(0, 15, 0);
        ovladani.update();

        // Načtení modelu
        new GLTFLoader().load("assets/kostel.glb", (gltf) => scena.add(gltf.scene));

        // Vykreslování v každém snímku
        renderer.setAnimationLoop(() => renderer.render(scena, kamera));
    </script>
</body>
</html>
```

<figure markdown>
![](../assets/cviceni11/threejs.png){ width="700" }
    <figcaption>Stejný model vykreslený pomocí Three.js</figcaption>
</figure>


???+ note "&nbsp;<span style="color:#448aff">Užitečné odkazy</span>"
    - model-viewer – dokumentace a&nbsp;příklady: <https://modelviewer.dev/>
    - model-viewer Editor (nastavení kamery, hotspotů a&nbsp;světla v&nbsp;prohlížeči): <https://modelviewer.dev/editor/>
    - Three.js – příklady: <https://threejs.org/examples/>
    - glTF Viewer (kontrola modelu před publikací): <https://gltf-viewer.donmccurdy.com/>
    - MDN – HTML, CSS a&nbsp;JavaScript: <https://developer.mozilla.org/cs/>
    - GitHub Pages: <https://pages.github.com/>
