// A digitális múzeum motorja. A tárgyak tartalma NEM itt van, hanem a targyak/ mappában.
const TERMEK = {
  epitok:      { nev: "Építők terme",      fal: "kek" },
  tulvilag:    { nev: "Túlvilág terme",    fal: "malachit" },
  feliratok:   { nev: "Feliratok terme",   fal: "okker" },
  elocsarnok:  { nev: "Előcsarnok",        fal: "fajansz" },
};
const ALLAPOT = { minta: "Mintatárgy", keszul: "Még készül", kesz: "" };
// Creality K1: a tárgyasztal 22 × 22 cm, a legnagyobb magasság 25 cm. Más nyomtatónál írjátok át!
const NYOMTATO_CM = 22;

const mozgas = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const lista = (x) => (Array.isArray(x) ? x : []);
const szam = (n, t = 1) => (Math.round((n + 1e-9) * 10 ** t) / 10 ** t).toLocaleString("hu-HU", { maximumFractionDigits: t });
const biztosUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : null);

async function betolt(ut) {
  const v = await fetch(ut, { cache: "no-cache" });
  if (!v.ok) throw new Error(`Nem találom ezt a fájlt: ${ut}`);
  const nyers = await v.text();
  try { return JSON.parse(nyers); }
  catch (e) {
    throw new Error(`Hibás a fájl: ${ut}\n${e.message}\n\nGyakori okok: hiányzó vessző két sor között, felesleges vessző az utolsó sor után, vagy hiányzó idézőjel.`);
  }
}

function modell(slug, t) {
  if (!t.modell) return `<div class="nincskep"><p>Ide kerül a 3D-modell.</p></div>`;
  return `<model-viewer src="targyak/${esc(slug)}/${esc(t.modell)}" alt="${esc(t.nev)} forgatható 3D-modellje"
    camera-controls touch-action="pan-y" ${mozgas ? "auto-rotate" : ""} auto-rotate-delay="0" rotation-per-second="14deg"
    camera-orbit="${esc(t.kamera || "35deg 74deg auto")}" interaction-prompt="none" shadow-intensity="1.1" shadow-softness=".8" exposure="1.05" loading="lazy"></model-viewer>`;
}

const ures = (mit) => `<p class="ures">${mit}</p>`;

async function kezdolap() {
  const nevsor = await betolt("targyak/lista.json");
  const eredmeny = await Promise.allSettled(nevsor.map((s) => betolt(`targyak/${s}/adatok.json`)));
  $("#termek").innerHTML = eredmeny.map((e, i) => {
    const slug = nevsor[i];
    if (e.status === "rejected") return `<section class="hiba"><h2>${esc(slug)}</h2><pre>${esc(e.reason.message)}</pre></section>`;
    const t = e.value, terem = TERMEK[t.terem] || TERMEK.elocsarnok, cel = `targy.html?id=${encodeURIComponent(slug)}`;
    return `<section class="terem fal fal-${terem.fal}">
      <div class="kep">${modell(slug, t)}</div>
      <div><p class="teremnev">${terem.nev}</p>
        <h2><a href="${cel}">${esc(t.nev)}</a></h2>
        <p class="bevezeto">${esc(t.bevezeto)}</p>
        <a class="gomb" href="${cel}">Megnézem a tárgyat</a>${ALLAPOT[t.allapot] ? `<span class="jelzes">${ALLAPOT[t.allapot]}</span>` : ""}</div>
    </section>`;
  }).join("");
}

function meretaranyMuhely(t) {
  const m = t.meretek;
  if (!m?.magassagM || !m?.szelessegM || !m?.meretarany) return "";
  return `<section><h2>Méretarány-műhely</h2>
    <p>Mozgasd a csúszkát! Mekkora lesz a modell, ha másik méretarányt választunk?</p>
    <div class="muhely"><div>
      <label for="arany">Méretarány</label><output id="aranyki" for="arany"></output>
      <input id="arany" type="range" min="0" max="100" step="1">
      <table><thead><tr><th></th><th>Valódi</th><th>Modell</th></tr></thead><tbody id="meretsor"></tbody></table>
      <p id="itelet" style="margin:1rem 0 0" aria-live="polite"></p></div>
      <svg id="rajz" viewBox="0 0 520 400" role="img" aria-label="A modell mérete egy 15 centiméteres ceruza mellett"></svg>
    </div>${m.megjegyzes ? `<p style="margin-top:1rem">${esc(m.megjegyzes)}</p>` : ""}</section>`;
}

function muhelyIndit(t) {
  const cs = $("#arany"); if (!cs) return;
  const m = t.meretek, N0 = m.meretarany;
  // A csúszka az alap méretarány harmada és háromszorosa között mozog, a közepe az alapérték.
  const kerek = (n) => { const l = n >= 100 ? 10 ** (Math.floor(Math.log10(n)) - 1) : n >= 10 ? 1 : 0.1; return Math.round(n / l) * l; };
  const meter = (x) => (x >= 1 ? `${szam(x, 2)} m` : `${szam(x * 100)} cm`);
  const frissit = () => {
    const p = +cs.value, N = p === 50 ? N0 : kerek(N0 * 3 ** ((p - 50) / 50));
    const mag = (m.magassagM * 100) / N, szel = (m.szelessegM * 100) / N;
    $("#aranyki").textContent = `1 : ${szam(N, 1)}`;
    cs.setAttribute("aria-valuetext", `1 az ${szam(N, 1)}-hez`);
    let sor = `<tr><th>Magasság</th><td>${meter(m.magassagM)}</td><td>${szam(mag)} cm</td></tr>
      <tr><th>Szélesség</th><td>${meter(m.szelessegM)}</td><td>${szam(szel)} cm</td></tr>`;
    if (m.alak === "gula") {
      sor += `<tr><th>Térfogat</th><td>${szam((m.szelessegM ** 2 * m.magassagM) / 3, 0)} m³</td><td>${szam((szel ** 2 * mag) / 3, 0)} cm³</td></tr>`;
    }
    $("#meretsor").innerHTML = sor;
    const nagy = Math.max(mag, szel);
    $("#itelet").textContent = nagy > NYOMTATO_CM
      ? `Ez egyben nem fér rá egy ${NYOMTATO_CM} cm-es tárgyasztalra: darabolni kell, vagy kisebb méretarány kell.`
      : Math.min(mag, szel) < 2 ? "Ráfér a tárgyasztalra, de a vékony részletek elveszhetnek."
      : `Ráfér egy ${NYOMTATO_CM} cm-es tárgyasztalra.`;
    // Rajz: 15 cm-es ceruza és a modell sziluettje azonos léptékben
    const k = Math.min(330 / Math.max(mag, 15), 380 / Math.max(szel, 4)), y = 360, x = 110 + (szel * k) / 2;
    const w = (szel * k) / 2, h = mag * k, c = 15 * k;
    const alak = m.alak === "gula" ? `M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}Z`
      : m.alak === "obeliszk" ? `M${x - w} ${y}L${x - w * .67} ${y - h * .92}L${x} ${y - h}L${x + w * .67} ${y - h * .92}L${x + w} ${y}Z`
      : m.alak === "edeny" ? `M${x - w * .7} ${y}C${x - w * 1.1} ${y - h * .4} ${x - w} ${y - h * .55} ${x - w * .6} ${y - h * .62}L${x - w * .5} ${y - h}L${x + w * .5} ${y - h}L${x + w * .6} ${y - h * .62}C${x + w} ${y - h * .55} ${x + w * 1.1} ${y - h * .4} ${x + w * .7} ${y}Z`
      : `M${x - w} ${y}V${y - h}H${x + w}V${y}Z`;
    const cw = Math.max(4, .7 * k);
    $("#rajz").innerHTML = `<path d="M0 ${y}H520" stroke="#cfd6d5" stroke-width="2"/>
      <path d="M${40 - cw / 2} ${y}V${y - c * .87}L40 ${y - c}L${40 + cw / 2} ${y - c * .87}V${y}Z" fill="#f0b429"/>
      <path d="${alak}" fill="var(--fal)"/>
      <text x="4" y="384">15 cm-es ceruza</text><text x="${Math.max(x, 175)}" y="384" text-anchor="middle">modell</text>`;
  };
  cs.addEventListener("input", frissit); frissit();
}

async function targylap() {
  const slug = new URLSearchParams(location.search).get("id") || "";
  if (!/^[a-z0-9_-]+$/.test(slug)) throw new Error("Nincs ilyen tárgy. Válassz egyet a kezdőlapon!");
  const t = await betolt(`targyak/${slug}/adatok.json`);
  const terem = TERMEK[t.terem] || TERMEK.elocsarnok;
  document.title = `${t.nev} – Digitális Időutazás`;
  document.documentElement.style.setProperty("--fal", `var(--${terem.fal})`);
  $("#fejresz").className = `fal fal-${terem.fal}`;
  const sor = (c, e) => (e ? `<dt>${c}</dt><dd>${esc(e)}</dd>` : "");
  $("#targyfej").innerHTML = `<div class="kep">${modell(slug, t)}</div><div>
    <p class="teremnev">${terem.nev}</p><h1>${esc(t.nev)}</h1><p class="bevezeto">${esc(t.bevezeto)}</p>
    <dl class="adatok">${sor("Kor", t.kor)}${sor("Lelőhely", t.hely)}${sor("Anyag", t.anyag)}${sor(t.allapot === "keszul" ? "Készíti" : "Készítette", t.csoport)}</dl></div>`;
  const figy = {
    minta: "<strong>Ez egy mintatárgy.</strong> Megmutatja, hogyan néz majd ki egy kész oldal. A csoport saját munkája kerül a helyére.",
    keszul: "<strong>Ez az oldal még készül.</strong> A 3D-modell egyelőre helykitöltő, a csoport sajátja kerül a helyére.",
  }[t.allapot];
  if (figy) { $("#figy").innerHTML = `<p>${figy}</p>`; $("#figy").hidden = false; }

  const ul = (x) => `<ul>${lista(x).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
  const szoveg = lista(t.szoveg).map((r) => `<h3>${esc(r.cim)}</h3>${lista(r.bekezdesek).map((b) => `<p>${esc(b)}</p>`).join("")}`).join("");
  const naplo = lista(t.ainaplo).map((n) => `<tr><td>${esc(n.allitas)}</td><td>${esc(n.ellenorzes)}</td><td>${esc(n.dontes)}</td></tr>`).join("");
  const lepes = lista(t.keszites).map((l) => `<li>${l.kep ? `<img src="targyak/${slug}/${esc(l.kep)}" alt="${esc(l.cim)}" loading="lazy">` : ""}<h3>${esc(l.cim)}</h3><p>${esc(l.leiras)}</p></li>`).join("");
  const forras = lista(t.forrasok).map((f) => { const u = biztosUrl(f.url); return `<li>${u ? `<a href="${esc(u)}">${esc(f.cim)}</a>` : esc(f.cim)}</li>`; }).join("");
  const van = lista(t.biztos).length || lista(t.feltetelezes).length;
  $("#tartalom").innerHTML = `
    <section class="szoveg"><h2>A tárgy története</h2>${szoveg || ures("A csoport most kutatja a tárgy történetét.")}</section>
    ${van ? `<section><h2>Mennyire vagyunk biztosak benne?</h2><div class="ket"><div><h3>Ezt biztosan tudjuk</h3>${ul(t.biztos)}</div><div><h3>Ezt csak feltételezzük</h3>${ul(t.feltetelezes)}</div></div></section>` : ""}
    ${meretaranyMuhely(t)}
    <section><h2>AI-napló: utánajártunk</h2>${naplo ? `<div class="gorget" tabindex="0" role="region" aria-label="AI-napló táblázat"><table><thead><tr><th>Az állítás</th><th>Hogyan ellenőriztük?</th><th>Mit döntöttünk?</th></tr></thead><tbody>${naplo}</tbody></table></div>` : ures("Ide kerülnek az AI-tól kapott állítások és az ellenőrzésük.")}</section>
    <section><h2>Így készült</h2>${lepes ? `<ol class="lepesek">${lepes}</ol>` : ures("Ide kerülnek a tervrajz, a modellezés és a nyomtatás képei.")}</section>
    ${lista(t.reflexio).length ? `<section><h2>Amit közben tanultunk</h2><div class="ket">${ul(t.reflexio)}</div></section>` : ""}
    <section><h2>Források</h2>${forras ? `<ol class="forrasok">${forras}</ol>` : ures("Legalább két megbízható forrás kell ide.")}</section>`;
  muhelyIndit(t);
}

const indit = { kezdolap, targylap }[document.body.dataset.oldal];
indit?.().catch((e) => {
  const file = location.protocol === "file:";
  $("main").innerHTML = `<div class="hiba"><h1>Valami nem stimmel</h1><pre>${esc(file ? "Az oldalt helyi szerverrel kell megnyitni. VS Code-ban: jobb gomb az index.html fájlon, majd „Open with Live Server”." : e.message)}</pre><p><a href="index.html">Vissza a kezdőlapra</a></p></div>`;
});
