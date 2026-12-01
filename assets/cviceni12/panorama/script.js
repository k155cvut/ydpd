// Panorama z 3D modelu – nástroj pro cvičení YDPD
// Načte model GLB, na kliknutých stanovištích vyrenderuje sférická panoramata
// (ekvidistantní válcová projekce 2 : 1, střed obrázku = sever) a vygeneruje
// mapu a kód stanovišť pro Photo Sphere Viewer.

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// ---------- základ scény ----------
const kontejner = document.getElementById("scena");
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
// stejné tónové mapování (ACES) používá i převod do panoramatu
renderer.toneMapping = THREE.ACESFilmicToneMapping;
kontejner.appendChild(renderer.domElement);

const scena = new THREE.Scene();
scena.background = new THREE.Color(0xb9d3e6);

// měkké okolní světlo pro materiály PBR z glTF
const pmrem = new THREE.PMREMGenerator(renderer);
scena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scena.environmentIntensity = 0.25;

const nebeSvetlo = new THREE.HemisphereLight(0xdde9f3, 0x6b5d4a, 0.7);
scena.add(nebeSvetlo);
const slunce = new THREE.DirectionalLight(0xfff3e0, 3.2);
slunce.castShadow = true;
slunce.shadow.mapSize.set(4096, 4096);
slunce.shadow.bias = -0.0004;
slunce.shadow.normalBias = 0.05;
scena.add(slunce, slunce.target);

const kamera = new THREE.PerspectiveCamera(50, 1, 0.1, 10000);
const ovladani = new OrbitControls(kamera, renderer.domElement);
ovladani.enableDamping = true;

// obloha: koule s přechodem barev od obzoru k zenitu
const obloha = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 24),
    new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
            zenit: { value: new THREE.Color(0x3f78b5) },
            obzor: { value: new THREE.Color(0xd5e4ee) },
            zem: { value: new THREE.Color(0x8a8f86) },
        },
        vertexShader: `
            varying vec3 vSmer;
            void main() {
                vSmer = normalize(position);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
        fragmentShader: `
            uniform vec3 zenit; uniform vec3 obzor; uniform vec3 zem;
            varying vec3 vSmer;
            void main() {
                float h = vSmer.y;
                vec3 c = h > 0.0 ? mix(obzor, zenit, pow(h, 0.6)) : mix(obzor, zem, min(-h * 6.0, 1.0));
                gl_FragColor = vec4(c, 1.0);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    })
);
obloha.renderOrder = -1;
obloha.frustumCulled = false;
scena.add(obloha);

// ---------- stav aplikace ----------
let model = null;          // načtený model
let ramec = null;          // obalový kvádr modelu
let velikost = 100;        // úhlopříčka modelu
let mapaInfo = null;       // rozsah stažené mapy (pro přepočet na pixely)
const stanoviste = [];     // {id, bod: Vector3 (na zemi), vyska, znacka}
const vyber = { sever: new THREE.Vector3(0, 0, -1), vychod: new THREE.Vector3(1, 0, 0) };
const NAHORU = new THREE.Vector3(0, 1, 0);

const $ = (id) => document.getElementById(id);

function hlaska(text, trvani = 2500) {
    const el = $("hlaska");
    el.textContent = text;
    el.style.display = text ? "block" : "none";
    clearTimeout(hlaska.t);
    if (text && trvani) hlaska.t = setTimeout(() => (el.style.display = "none"), trvani);
}

// ---------- načtení modelu ----------
const loader = new GLTFLoader();

function nactiModel(url, nazev) {
    hlaska("Načítám model…", 0);
    loader.load(url, (gltf) => {
        if (model) scena.remove(model);
        model = gltf.scene;
        model.traverse((o) => {
            if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
        });
        scena.add(model);
        ramec = new THREE.Box3().setFromObject(model);
        velikost = ramec.getSize(new THREE.Vector3()).length();
        nastavPohled();
        nastavSlunce();
        smazVse();
        const r = ramec.getSize(new THREE.Vector3());
        $("infoModel").textContent = `${nazev}: ${r.x.toFixed(0)} × ${r.z.toFixed(0)} m, výška ${r.y.toFixed(0)} m`;
        hlaska("Model načten. Kliknutím přidejte stanoviště.");
    }, undefined, (chyba) => {
        console.error(chyba);
        hlaska("Model se nepodařilo načíst (podrobnosti v konzoli).", 5000);
    });
}

function nastavPohled() {
    // střed pohledu = povrch modelu uprostřed (paprsek shora dolů)
    const stred = ramec.getCenter(new THREE.Vector3());
    const paprsek = new THREE.Raycaster(stred.clone().setY(ramec.max.y + 1), new THREE.Vector3(0, -1, 0));
    const povrch = paprsek.intersectObject(model, true)[0];
    if (povrch) stred.copy(povrch.point);
    kamera.near = velikost / 5000;
    kamera.far = velikost * 20;
    kamera.updateProjectionMatrix();
    kamera.position.copy(stred)
        .addScaledVector(vyber.vychod, velikost * 0.35)
        .addScaledVector(vyber.sever, -velikost * 0.45)
        .addScaledVector(NAHORU, velikost * 0.45);
    ovladani.target.copy(stred);
    ovladani.update();
}

$("soubor").addEventListener("change", (e) => {
    const f = e.target.files[0];
    if (f) nactiModel(URL.createObjectURL(f), f.name);
});
$("ukazka").addEventListener("click", () => nactiModel("assets/frymburk_scena.glb", "Frymburk"));

// přetažení souboru do okna
kontejner.addEventListener("dragover", (e) => e.preventDefault());
kontejner.addEventListener("drop", (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) nactiModel(URL.createObjectURL(f), f.name);
});

// směr severu v souřadnicích modelu
$("sever").addEventListener("change", () => {
    const osy = {
        "-z": [0, 0, -1], "+z": [0, 0, 1], "+x": [1, 0, 0], "-x": [-1, 0, 0],
    };
    vyber.sever.set(...osy[$("sever").value]);
    vyber.vychod.crossVectors(vyber.sever, NAHORU);
    nastavSlunce();
    prekresliSeznam();
});

// ---------- slunce ----------
function nastavSlunce() {
    if (!ramec) return;
    const az = THREE.MathUtils.degToRad(+$("slunceAz").value);
    const vys = THREE.MathUtils.degToRad(+$("slunceVys").value);
    const stred = ramec.getCenter(new THREE.Vector3());
    const smer = new THREE.Vector3()
        .addScaledVector(vyber.sever, Math.cos(az) * Math.cos(vys))
        .addScaledVector(vyber.vychod, Math.sin(az) * Math.cos(vys))
        .addScaledVector(NAHORU, Math.sin(vys));
    slunce.position.copy(stred).addScaledVector(smer, velikost);
    slunce.target.position.copy(stred);
    const s = slunce.shadow.camera;
    s.left = s.bottom = -velikost * 0.6;
    s.right = s.top = velikost * 0.6;
    s.near = 0.1;
    s.far = velikost * 2.5;
    s.updateProjectionMatrix();
}
$("slunceAz").addEventListener("input", nastavSlunce);
$("jas").addEventListener("input", () => (renderer.toneMappingExposure = +$("jas").value));
$("slunceVys").addEventListener("input", nastavSlunce);

// ---------- stanoviště ----------
const raycaster = new THREE.Raycaster();
let stisk = null;
renderer.domElement.addEventListener("pointerdown", (e) => (stisk = [e.clientX, e.clientY]));
renderer.domElement.addEventListener("pointerup", (e) => {
    // klik = tlačítko pustíme skoro na stejném místě (jinak jde o otáčení pohledu)
    if (!model || !stisk || Math.hypot(e.clientX - stisk[0], e.clientY - stisk[1]) > 4) return;
    const r = renderer.domElement.getBoundingClientRect();
    const mys = new THREE.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1
    );
    raycaster.setFromCamera(mys, kamera);
    const zasah = raycaster.intersectObject(model, true)[0];
    if (zasah) pridejStanoviste(zasah.point);
});

function pridejStanoviste(bod) {
    let id = $("nazev").value.trim().replace(/[^\w-]/g, "_") || "stanoviste";
    while (stanoviste.some((s) => s.id === id)) id += "_2";
    const znacka = new THREE.Mesh(
        new THREE.ConeGeometry(velikost / 250, velikost / 80, 16),
        new THREE.MeshBasicMaterial({ color: 0xf0ab00 })
    );
    znacka.rotation.x = Math.PI;               // špička dolů na stanoviště
    znacka.position.copy(bod).addScaledVector(NAHORU, velikost / 160);
    scena.add(znacka);
    stanoviste.push({ id, bod: bod.clone(), vyska: +$("vyska").value, znacka });
    // další návrh názvu: stanoviste1 → stanoviste2
    $("nazev").value = id.replace(/\d*$/, (n) => (n ? +n + 1 : 2));
    prekresliSeznam();
}

// souřadnice stanoviště: východ, sever, výška
function souradnice(s) {
    return { e: s.bod.dot(vyber.vychod), n: s.bod.dot(vyber.sever), h: s.bod.y };
}

// azimut z jednoho stanoviště na druhé (0° = sever, kladně po směru hodinových ručiček)
function azimut(z, na) {
    const a = souradnice(z), b = souradnice(na);
    const az = THREE.MathUtils.radToDeg(Math.atan2(b.e - a.e, b.n - a.n));
    return (az + 360) % 360;
}

function prekresliSeznam() {
    const ul = $("seznam");
    ul.innerHTML = "";
    stanoviste.forEach((s, i) => {
        const c = souradnice(s);
        const li = document.createElement("li");
        li.innerHTML = `
            <div class="hlava"><b>${s.id}</b>
                <span class="akce">
                    <button data-akce="pohled" title="Podívat se ze stanoviště">Pohled</button>
                    <button data-akce="render" title="Vyrenderovat a stáhnout panorama">Render</button>
                    <button data-akce="smazat" class="vedlejsi" title="Smazat stanoviště">✕</button>
                </span>
            </div>
            <div class="souradnice">E ${c.e.toFixed(1)}  N ${c.n.toFixed(1)}  H ${c.h.toFixed(1)} m · oko ${s.vyska} m</div>`;
        li.querySelector("[data-akce=pohled]").onclick = () => pohledZeStanoviste(s);
        li.querySelector("[data-akce=render]").onclick = () => renderStahni([s]);
        li.querySelector("[data-akce=smazat]").onclick = () => {
            scena.remove(s.znacka);
            stanoviste.splice(i, 1);
            prekresliSeznam();
        };
        ul.appendChild(li);
    });
    generujKod();
}

function smazVse() {
    stanoviste.forEach((s) => scena.remove(s.znacka));
    stanoviste.length = 0;
    mapaInfo = null;
    prekresliSeznam();
}

function oko(s) {
    return s.bod.clone().addScaledVector(NAHORU, s.vyska);
}

function pohledZeStanoviste(s) {
    const o = oko(s);
    ovladani.target.copy(o).addScaledVector(vyber.sever, 0.01);
    kamera.position.copy(o);
    kamera.near = 0.05;
    kamera.updateProjectionMatrix();
    ovladani.update();
    hlaska("Pohled ze stanoviště – tažením se rozhlížejte, kolečkem se vzdálíte.");
}

// ---------- render panoramatu ----------
// 1) CubeCamera vyfotí scénu do šesti směrů (krychlová mapa),
// 2) shader převede krychlovou mapu do ekvidistantní válcové projekce.
const prevod = new THREE.ShaderMaterial({
    uniforms: {
        krychle: { value: null },
        sever: { value: new THREE.Vector3() },
        vychod: { value: new THREE.Vector3() },
        jas: { value: 1 },
    },
    vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `
        uniform samplerCube krychle;
        uniform vec3 sever; uniform vec3 vychod; uniform float jas;
        varying vec2 vUv;
        const float PI = 3.141592653589793;
        // tónové mapování ACES (stejné jako THREE.ACESFilmicToneMapping)
        vec3 RRTAndODTFit(vec3 v) {
            vec3 a = v * (v + 0.0245786) - 0.000090537;
            vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
            return a / b;
        }
        vec3 aces(vec3 c) {
            const mat3 VSTUP = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
            const mat3 VYSTUP = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
            c = VYSTUP * RRTAndODTFit(VSTUP * (c / 0.6));
            return clamp(c, 0.0, 1.0);
        }
        void main() {
            float yaw = (vUv.x - 0.5) * 2.0 * PI;     // −180° … +180°, střed = sever
            float pitch = (vUv.y - 0.5) * PI;         // −90° … +90°
            vec3 smer = sever * cos(yaw) * cos(pitch)
                      + vychod * sin(yaw) * cos(pitch)
                      + vec3(0.0, 1.0, 0.0) * sin(pitch);
            vec3 c = aces(textureCube(krychle, smer).rgb * jas);
            // lineární barvy → sRGB
            c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
            gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
        }`,
    depthTest: false,
});
const prevodScena = new THREE.Scene();
prevodScena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), prevod));
const prevodKamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// pixely z render targetu do canvasu (řádky jsou v WebGL odspodu nahoru)
function doCanvasu(rt, w, h) {
    const px = new Uint8Array(w * h * 4);
    renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    const data = ctx.createImageData(w, h);
    const radek = w * 4;
    for (let y = 0; y < h; y++) {
        data.data.set(px.subarray((h - 1 - y) * radek, (h - y) * radek), y * radek);
    }
    ctx.putImageData(data, 0, 0);
    return canvas;
}

function stahni(canvas, nazev, kvalita = 0.9) {
    return new Promise((hotovo) => {
        canvas.toBlob((blob) => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = nazev;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
            hotovo();
        }, "image/jpeg", kvalita);
    });
}

function renderPanorama(s) {
    const sirka = Math.min(+$("rozliseni").value, renderer.capabilities.maxTextureSize);
    const vyska = sirka / 2;
    const strana = Math.min(Math.max(sirka / 2, 1024), renderer.capabilities.maxCubemapSize);

    const kostkaRT = new THREE.WebGLCubeRenderTarget(strana, { type: THREE.HalfFloatType });
    const cubeKamera = new THREE.CubeCamera(0.05, velikost * 20, kostkaRT);
    const o = oko(s);
    cubeKamera.position.copy(o);
    obloha.position.copy(o);

    // pomocné objekty do panoramatu nepatří
    stanoviste.forEach((x) => (x.znacka.visible = false));
    cubeKamera.update(renderer, scena);
    stanoviste.forEach((x) => (x.znacka.visible = true));

    const vystupRT = new THREE.WebGLRenderTarget(sirka, vyska);
    prevod.uniforms.krychle.value = kostkaRT.texture;
    prevod.uniforms.sever.value.copy(vyber.sever);
    prevod.uniforms.vychod.value.copy(vyber.vychod);
    prevod.uniforms.jas.value = +$("jas").value;
    renderer.setRenderTarget(vystupRT);
    renderer.render(prevodScena, prevodKamera);
    renderer.setRenderTarget(null);

    const canvas = doCanvasu(vystupRT, sirka, vyska);
    kostkaRT.dispose();
    vystupRT.dispose();
    return canvas;
}

async function renderStahni(seznam) {
    if (!seznam.length) return hlaska("Nejdřív kliknutím přidejte stanoviště.");
    const tlacitka = document.querySelectorAll("button");
    tlacitka.forEach((b) => (b.disabled = true));
    for (const s of seznam) {
        hlaska(`Renderuji ${s.id}…`, 0);
        await new Promise((r) => setTimeout(r, 30));  // ať se hláška stihne zobrazit
        const canvas = renderPanorama(s);
        $("vysledek").src = canvas.toDataURL("image/jpeg", 0.7);
        $("vysledek").style.display = "block";
        await stahni(canvas, `${s.id}.jpg`);
        if ($("nahled").checked) {
            const n = document.createElement("canvas");
            n.width = 400;
            n.height = 200;
            n.getContext("2d").drawImage(canvas, 0, 0, 400, 200);
            await stahni(n, `${s.id}_nahled.jpg`, 0.85);
        }
    }
    tlacitka.forEach((b) => (b.disabled = false));
    obloha.position.copy(kamera.position);
    hlaska("Hotovo – panoramata jsou ve složce Stažené soubory.");
}
$("renderVse").addEventListener("click", () => renderStahni(stanoviste));

// ---------- mapa (pohled shora) ----------
$("mapa").addEventListener("click", async () => {
    if (!model) return hlaska("Nejdřív načtěte model.");
    const px = +$("mapaVelikost").value;
    // rozsah modelu v souřadnicích východ/sever
    const rohy = [];
    for (const x of [ramec.min.x, ramec.max.x])
        for (const z of [ramec.min.z, ramec.max.z]) rohy.push(new THREE.Vector3(x, 0, z));
    const e = rohy.map((v) => v.dot(vyber.vychod)), n = rohy.map((v) => v.dot(vyber.sever));
    const strana = Math.max(Math.max(...e) - Math.min(...e), Math.max(...n) - Math.min(...n));
    const eS = (Math.max(...e) + Math.min(...e)) / 2, nS = (Math.max(...n) + Math.min(...n)) / 2;

    const ortho = new THREE.OrthographicCamera(-strana / 2, strana / 2, strana / 2, -strana / 2, 0.1, velikost * 4);
    ortho.up.copy(vyber.sever);                // sever nahoře
    const stred = new THREE.Vector3().addScaledVector(vyber.vychod, eS).addScaledVector(vyber.sever, nS);
    ortho.position.copy(stred).setY(ramec.max.y + velikost);
    ortho.lookAt(stred.clone().setY(ramec.min.y));

    const rt = new THREE.WebGLRenderTarget(px, px, { samples: 4 });
    rt.texture.colorSpace = THREE.SRGBColorSpace;
    stanoviste.forEach((x) => (x.znacka.visible = false));
    obloha.visible = false;
    renderer.setRenderTarget(rt);
    renderer.render(scena, ortho);
    renderer.setRenderTarget(null);
    obloha.visible = true;
    stanoviste.forEach((x) => (x.znacka.visible = true));

    await stahni(doCanvasu(rt, px, px), "mapa.jpg");
    rt.dispose();
    mapaInfo = { eMin: eS - strana / 2, nMax: nS + strana / 2, mPx: strana / px, px };
    generujKod();
    hlaska(`Mapa stažena (${px} × ${px} px, ${mapaInfo.mPx.toFixed(2)} m/px).`);
});

// ---------- kód pro Photo Sphere Viewer ----------
function generujKod() {
    const radky = ["const stanoviste = ["];
    for (const s of stanoviste) {
        const c = souradnice(s);
        radky.push("    {");
        radky.push(`        id: "${s.id}",`);
        radky.push(`        panorama: "assets/${s.id}.jpg",`);
        radky.push(`        thumbnail: "assets/${s.id}_nahled.jpg",`);
        radky.push(`        name: "${s.id}",`);
        if (mapaInfo) {
            const x = Math.round((c.e - mapaInfo.eMin) / mapaInfo.mPx);
            const y = Math.round((mapaInfo.nMax - c.n) / mapaInfo.mPx);
            radky.push(`        map: { x: ${x}, y: ${y} },`);
        }
        radky.push("        links: [");
        for (const jine of stanoviste) {
            if (jine === s) continue;
            const az = Math.round(azimut(s, jine));
            radky.push(`            { nodeId: "${jine.id}", position: { yaw: "${az}deg", pitch: "0deg" } },`);
        }
        radky.push("        ],");
        radky.push("    },");
    }
    radky.push("];");
    if (mapaInfo) {
        radky.push("");
        radky.push("// do konfigurace VirtualTourPlugin:");
        radky.push(`// map: { imageUrl: "assets/mapa.jpg", size: { width: ${mapaInfo.px}, height: ${mapaInfo.px} } },`);
    }
    $("kod").value = radky.join("\n");
}
$("kopirovat").addEventListener("click", async () => {
    await navigator.clipboard.writeText($("kod").value);
    hlaska("Kód zkopírován do schránky.");
});

// ---------- vykreslování ----------
function zmenaVelikosti() {
    const w = kontejner.clientWidth, h = kontejner.clientHeight;
    renderer.setSize(w, h);
    kamera.aspect = w / h;
    kamera.updateProjectionMatrix();
}
window.addEventListener("resize", zmenaVelikosti);
zmenaVelikosti();

const smerPohledu = new THREE.Vector3();
renderer.setAnimationLoop(() => {
    ovladani.update();
    obloha.position.copy(kamera.position);
    obloha.scale.setScalar(kamera.far * 0.9);
    // kompas: natočení šipky podle směru pohledu kamery
    kamera.getWorldDirection(smerPohledu);
    const uhel = Math.atan2(smerPohledu.dot(vyber.vychod), smerPohledu.dot(vyber.sever));
    $("strelka").style.transform = `rotate(${-uhel}rad)`;
    renderer.render(scena, kamera);
});
generujKod();

// pro ladění a pokročilé použití z konzole prohlížeče
window.nastroj = { scena, stanoviste, pridejStanoviste, renderPanorama, nactiModel };
