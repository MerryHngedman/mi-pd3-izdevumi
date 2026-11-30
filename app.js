"use strict";

const STORAGE_KEY = "pd3-izdevumi";
const CATEGORIES = ["Pārtika", "Transports", "Mājoklis", "Izklaide", "Veselība", "Cits"];

const forma = document.querySelector("#izdevumu-forma");
const aprakstsInput = document.querySelector("#apraksts");
const summaInput = document.querySelector("#summa");
const kategorijaInput = document.querySelector("#kategorija");
const datumsInput = document.querySelector("#datums");
const atkartotInput = document.querySelector("#atkartot");
const formasKluda = document.querySelector("#formas-kluda");
const meklesanaInput = document.querySelector("#meklesana");
const meklesanasStatuss = document.querySelector("#meklesanas-statuss");
const saraksts = document.querySelector("#izdevumu-saraksts");
const kopsummaElement = document.querySelector("#izdevumu-kopsumma");
const menesaIzvele = document.querySelector("#menesa-izvele");
const kopsavilkumaRindas = document.querySelector("#kopsavilkuma-rindas");
const kopsavilkumaStatuss = document.querySelector("#kopsavilkuma-statuss");
const eksportetPoga = document.querySelector("#eksportet-csv");

let izdevumi = ieladetIzdevumus();
const atvertasIzdevumuGrupas = new Set();
let menesaMainasTaimeris = null;
let pedejaApstradataMenesaAtslega = iegutMenesaAtslegu(new Date());
menesaIzvele.addEventListener("change", atjaunotMenesaKopsavilkumu);
meklesanaInput.addEventListener("input", atjaunotIzdevumuSarakstu);
eksportetPoga.addEventListener("click", eksportetCSV);
forma.addEventListener("submit", pievienotIzdevumu);
window.addEventListener("focus", apstradatMenesaMainu);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") apstradatMenesaMainu();
});
generetAtkartojumusMenesim();
atjaunotIzdevumuSarakstu();
atjaunotMenesaKopsavilkumu();
ieplanotMenesaMainasParbaudi();

function ieladetIzdevumus() {
  try {
    const saglabats = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saglabats)) return [];
    return saglabats.map(normalizetIzdevumu);
  } catch (error) {
    console.error("Neizdevās nolasīt izdevumus:", error);
    return [];
  }
}

function saglabatIzdevumus() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(izdevumi));
}

function normalizetIzdevumu(izdevums) {
  return {
    id: String(izdevums.id),
    apraksts: String(izdevums.apraksts),
    summaCenti: Number.isInteger(izdevums.summaCenti) ? izdevums.summaCenti : 0,
    kategorija: CATEGORIES.includes(izdevums.kategorija) ? izdevums.kategorija : "Cits",
    datums: String(izdevums.datums),
    atkartot: ["nedela", "menesis"].includes(izdevums.atkartot) ? izdevums.atkartot : "nav",
    avotaId: izdevums.avotaId == null ? null : String(izdevums.avotaId),
    dzestsAutomatiskis: izdevums.dzestsAutomatiskis === true
  };
}

function pievienotIzdevumu(event) {
  event.preventDefault();
  formasKluda.textContent = "";

  const apraksts = aprakstsInput.value.trim();
  const summaTeksts = summaInput.value.trim().replace(",", ".");
  const summaCenti = parseSummaCentos(summaTeksts);
  const datums = datumsInput.value;
  const kategorija = kategorijaInput.value;
  const atkartot = atkartotInput.value;

  if (!apraksts) {
    formasKluda.textContent = "Ievadi aprakstu.";
    aprakstsInput.focus();
    return;
  }
  if (!Number.isFinite(Number(summaTeksts)) || Number(summaTeksts) <= 0) {
    formasKluda.textContent = "Summai jābūt lielākai par 0.";
    summaInput.focus();
    return;
  }
  if (!/^(\d+)(\.\d{1,2})?$/.test(summaTeksts) || summaCenti <= 0) {
    formasKluda.textContent = "Summai nedrīkst būt vairāk par 2 zīmēm aiz komata.";
    summaInput.focus();
    return;
  }
  if (!CATEGORIES.includes(kategorija)) {
    formasKluda.textContent = "Izvēlies kategoriju.";
    return;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datums) || !datumsIrDerigs(datums)) {
    formasKluda.textContent = "Izvēlies derīgu datumu.";
    datumsInput.focus();
    return;
  }

  izdevumi.push({
    id: unikalsId(),
    apraksts,
    summaCenti,
    kategorija,
    datums,
    atkartot,
    avotaId: null,
    dzestsAutomatiskis: false
  });
  saglabatIzdevumus();
  generetAtkartojumusMenesim();
  forma.reset();
  kategorijaInput.value = "Pārtika";
  atkartotInput.value = "nav";
  atjaunotIzdevumuSarakstu();
  atjaunotMenesaKopsavilkumu();
}

function parseSummaCentos(teksts) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(teksts)) return NaN;
  const [euro, centi = ""] = teksts.split(".");
  return Number(euro) * 100 + Number(centi.padEnd(2, "0"));
}

function unikalsId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function datumsNoVirknes(virkne) {
  const [gads, menesis, diena] = virkne.split("-").map(Number);
  return new Date(gads, menesis - 1, diena, 12, 0, 0, 0);
}

function datumsIrDerigs(virkne) {
  const [gads, menesis, diena] = virkne.split("-").map(Number);
  const datums = new Date(gads, menesis - 1, diena, 12, 0, 0, 0);
  return datums.getFullYear() === gads &&
    datums.getMonth() === menesis - 1 &&
    datums.getDate() === diena;
}

function formatetDatumu(virkne) {
  const [gads, menesis, diena] = virkne.split("-");
  return `${diena}.${menesis}.${gads}`;
}

function formatetCentrus(centi) {
  return `${(centi / 100).toLocaleString("lv-LV", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} €`;
}

function atjaunotIzdevumuSarakstu() {
  const vaicajums = normalizetMeklesanasVirkni(meklesanaInput.value);
  const redzamie = izdevumi
    .filter(izdevums => izdevums.dzestsAutomatiskis !== true)
    .filter(izdevums => normalizetMeklesanasVirkni(izdevums.apraksts).includes(vaicajums))
    .slice()
    .sort((a, b) => {
      if (a.datums !== b.datums) return b.datums.localeCompare(a.datums);
      const aIndekss = izdevumi.findIndex(x => x.id === a.id);
      const bIndekss = izdevumi.findIndex(x => x.id === b.id);
      return bIndekss - aIndekss;
    });

  saraksts.replaceChildren();
  if (redzamie.length === 0) {
    const ziņa = izdevumi.length === 0
      ? "Izdevumu saraksts ir tukšs."
      : "Neviena izdevuma apraksts neatbilst meklēšanas vaicājumam.";
    meklesanasStatuss.textContent = ziņa;
  } else {
    meklesanasStatuss.textContent = vaicajums
      ? `${redzamie.length} atrasti izdevumi.`
      : `${redzamie.length} izdevumi.`;
  }

  const grupas = new Map();
  redzamie.forEach((izdevums, indekss) => {
    const atslega = JSON.stringify([
      izdevums.apraksts.toLocaleLowerCase("lv-LV"),
      izdevums.kategorija.toLocaleLowerCase("lv-LV")
    ]);
    if (!grupas.has(atslega)) {
      grupas.set(atslega, { atslega, ieraksti: [], pedejaisIndekss: indekss });
    }
    grupas.get(atslega).ieraksti.push({ izdevums, indekss });
  });

  const sakartotasGrupas = [...grupas.values()].map(grupa => {
    grupa.ieraksti.sort((a, b) => {
      if (a.izdevums.datums !== b.izdevums.datums) {
        return b.izdevums.datums.localeCompare(a.izdevums.datums);
      }
      return b.indekss - a.indekss;
    });
    grupa.pedejaisDatums = grupa.ieraksti[0].izdevums.datums;
    grupa.pedejaisIndekss = grupa.ieraksti[0].indekss;
    return grupa;
  }).sort((a, b) => {
    if (a.pedejaisDatums !== b.pedejaisDatums) {
      return b.pedejaisDatums.localeCompare(a.pedejaisDatums);
    }
    return b.pedejaisIndekss - a.pedejaisIndekss;
  });

  sakartotasGrupas.forEach((grupa, grupasIndekss) => {
    const ieraksti = grupa.ieraksti.map(element => element.izdevums);
    const paraugs = ieraksti[0];
    const atverta = atvertasIzdevumuGrupas.has(grupa.atslega);
    const grupaElement = document.createElement("li");
    grupaElement.className = `expense-group${atverta ? " is-expanded" : ""}`;

    const galvene = document.createElement("button");
    galvene.type = "button";
    galvene.className = "expense-group-header";
    galvene.setAttribute("aria-expanded", String(atverta));
    const panelId = `expense-group-panel-${grupasIndekss}`;
    galvene.setAttribute("aria-controls", panelId);
    galvene.addEventListener("click", () => {
      const jaAtverta = !atvertasIzdevumuGrupas.has(grupa.atslega);
      if (!jaAtverta) {
        atvertasIzdevumuGrupas.delete(grupa.atslega);
      } else {
        atvertasIzdevumuGrupas.add(grupa.atslega);
      }
      grupaElement.className = `expense-group${jaAtverta ? " is-expanded" : ""}`;
      galvene.setAttribute("aria-expanded", String(jaAtverta));
      saturs.setAttribute("aria-hidden", String(!jaAtverta));
      saturs.inert = !jaAtverta;
    });

    const aprakstsBloks = document.createElement("span");
    aprakstsBloks.className = "expense-group-label";
    const apraksts = document.createElement("span");
    apraksts.className = "expense-description";
    apraksts.textContent = paraugs.apraksts;
    const meta = document.createElement("span");
    meta.className = "expense-meta";
    meta.textContent = `${paraugs.kategorija} · ${formatetPirkumuSkaitu(ieraksti.length)}`;
    aprakstsBloks.append(apraksts, meta);

    const kopsumma = ieraksti.reduce((summa, izdevums) => summa + izdevums.summaCenti, 0);
    const summa = document.createElement("span");
    summa.className = "expense-group-total";
    summa.textContent = `Kopā: ${formatetCentrus(kopsumma)}`;

    const bulta = document.createElement("span");
    bulta.className = "expense-group-chevron";
    bulta.setAttribute("aria-hidden", "true");
    bulta.textContent = "⌄";
    galvene.append(aprakstsBloks, summa, bulta);

    const saturs = document.createElement("div");
    saturs.id = panelId;
    saturs.className = "expense-group-content";
    saturs.setAttribute("aria-hidden", String(!atverta));
    saturs.inert = !atverta;
    const iekšpuse = document.createElement("div");
    iekšpuse.className = "expense-group-inner";
    const pirkumuSaraksts = document.createElement("ul");
    pirkumuSaraksts.className = "expense-purchase-list";

    ieraksti.forEach(izdevums => {
      const pirkums = document.createElement("li");
      pirkums.className = "expense-purchase";

      const datums = document.createElement("span");
      datums.className = "expense-purchase-date";
      datums.textContent = formatetDatumu(izdevums.datums);

      const pirkumaSumma = document.createElement("span");
      pirkumaSumma.className = "expense-purchase-amount";
      pirkumaSumma.textContent = formatetCentrus(izdevums.summaCenti);

      const darbibas = document.createElement("div");
      darbibas.className = "expense-actions";
      const dzestPoga = document.createElement("button");
      dzestPoga.type = "button";
      dzestPoga.className = "button button-danger";
      dzestPoga.textContent = "Dzēst";
      dzestPoga.addEventListener("click", () => dzestIzdevumu(izdevums.id));
      darbibas.append(dzestPoga);

      if (izdevums.atkartot !== "nav" && izdevums.avotaId === null) {
        const recurrPoga = document.createElement("button");
        recurrPoga.type = "button";
        recurrPoga.className = "button button-secondary recurring-action";
        recurrPoga.textContent = "Izveidot nākamo";
        recurrPoga.addEventListener("click", () => izveidotNakamoIzdevumu(izdevums));
        darbibas.append(recurrPoga);
      }

      pirkums.append(datums, pirkumaSumma, darbibas);
      pirkumuSaraksts.append(pirkums);
    });

    iekšpuse.append(pirkumuSaraksts);
    saturs.append(iekšpuse);
    grupaElement.append(galvene, saturs);
    saraksts.append(grupaElement);
  });

  const kopCenti = redzamie.reduce((summa, izdevums) => summa + izdevums.summaCenti, 0);
  kopsummaElement.textContent = formatetCentrus(kopCenti);
}

function formatetPirkumuSkaitu(skaits) {
  const pedejieDivi = skaits % 100;
  const vienskaitlis = skaits % 10 === 1 && pedejieDivi !== 11;
  return `${skaits} ${vienskaitlis ? "pirkums" : "pirkumi"}`;
}

function dzestIzdevumu(id) {
  const dzestais = izdevumi.find(izdevums => izdevums.id === id);
  if (dzestais && dzestais.avotaId !== null) {
    izdevumi.push({
      id: unikalsId(),
      apraksts: dzestais.apraksts,
      summaCenti: dzestais.summaCenti,
      kategorija: dzestais.kategorija,
      datums: dzestais.datums,
      atkartot: dzestais.atkartot,
      avotaId: dzestais.avotaId,
      dzestsAutomatiskis: true
    });
  }
  izdevumi = izdevumi.filter(izdevums => izdevums.id !== id);
  saglabatIzdevumus();
  atjaunotIzdevumuSarakstu();
  atjaunotMenesaKopsavilkumu();
}

function normalizetMeklesanasVirkni(teksts) {
  return teksts
    .toLocaleLowerCase("lv-LV")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ā]/g, "a")
    .replace(/[č]/g, "c")
    .replace(/[ē]/g, "e")
    .replace(/[ģ]/g, "g")
    .replace(/[ī]/g, "i")
    .replace(/[ķ]/g, "k")
    .replace(/[ļ]/g, "l")
    .replace(/[ņ]/g, "n")
    .replace(/[š]/g, "s")
    .replace(/[ū]/g, "u")
    .replace(/[ž]/g, "z");
}

function nakamaisJauPastav(avots) {
  return izdevumi.some(izdevums => izdevums.avotaId === avots.id);
}

function izveidotNakamoIzdevumu(avots) {
  const serijasIeraksti = izdevumi.filter(izdevums =>
    izdevums.id === avots.id ||
    izdevums.avotaId === avots.id
  );
  const noaktivi = serijasIeraksti
    .filter(izdevums => izdevums.dzestsAutomatiskis !== true)
    .sort((a, b) => b.datums.localeCompare(a.datums));
  const pamataIeraksts = noaktivi[0] || avots;
  const nakamaisDatums = avots.atkartot === "nedela"
    ? pieskaititNedelu(pamataIeraksts.datums)
    : pieskaititMenesi(pamataIeraksts.datums);
  const pastav = izdevumi.some(izdevums =>
    izdevums.avotaId === avots.id &&
    izdevums.datums === nakamaisDatums &&
    izdevums.dzestsAutomatiskis !== true
  );
  const dzests = izdevumi.some(izdevums =>
    izdevums.avotaId === avots.id &&
    izdevums.datums === nakamaisDatums &&
    izdevums.dzestsAutomatiskis === true
  );
  if (pastav || dzests) return;
  izdevumi.push({
    id: unikalsId(),
    apraksts: avots.apraksts,
    summaCenti: avots.summaCenti,
    kategorija: avots.kategorija,
    datums: nakamaisDatums,
    atkartot: avots.atkartot,
    avotaId: avots.id
  });
  saglabatIzdevumus();
  atjaunotIzdevumuSarakstu();
  atjaunotMenesaKopsavilkumu();
}

function pieskaititNedelu(YYYYMMDD) {
  const datums = datumsNoVirknes(YYYYMMDD);
  datums.setDate(datums.getDate() + 7);
  return virkneNoDatuma(datums);
}

function pieskaititMenesi(YYYYMMDD) {
  const datums = datumsNoVirknes(YYYYMMDD);
  const sakumaDiena = datums.getDate();
  const gads = datums.getFullYear();
  const menesis = datums.getMonth() + 1;
  let nakotneGads = gads;
  let nakotneMenesis = menesis + 1;
  if (nakotneMenesis > 12) {
    nakotneMenesis = 1;
    nakotneGads += 1;
  }
  const beiguDiena = jaunaMenesaBeiguDiena(nakotneGads, nakotneMenesis);
  const nakamaDiena = Math.min(sakumaDiena, beiguDiena);
  return `${nakotneGads}-${String(nakotneMenesis).padStart(2, "0")}-${String(nakamaDiena).padStart(2, "0")}`;
}

function jaunaMenesaBeiguDiena(gads, menesis) {
  return new Date(gads, menesis, 0, 12, 0, 0, 0).getDate();
}

function virkneNoDatuma(datums) {
  return `${datums.getFullYear()}-${String(datums.getMonth() + 1).padStart(2, "0")}-${String(datums.getDate()).padStart(2, "0")}`;
}

function iegutMenesaAtslegu(datums) {
  return `${datums.getFullYear()}-${String(datums.getMonth() + 1).padStart(2, "0")}`;
}

function apstradatMenesaMainu() {
  const menesaAtslega = iegutMenesaAtslegu(new Date());
  if (menesaAtslega !== pedejaApstradataMenesaAtslega) {
    pedejaApstradataMenesaAtslega = menesaAtslega;
    generetAtkartojumusMenesim();
    atjaunotIzdevumuSarakstu();
    atjaunotMenesaKopsavilkumu(menesaAtslega);
  }
  ieplanotMenesaMainasParbaudi();
}

function ieplanotMenesaMainasParbaudi() {
  if (menesaMainasTaimeris !== null) {
    clearTimeout(menesaMainasTaimeris);
  }

  const tagad = new Date();
  const nakamaisMenesis = new Date(
    tagad.getFullYear(),
    tagad.getMonth() + 1,
    1,
    0,
    0,
    5
  );
  const lidzParbaudei = Math.max(1000, nakamaisMenesis.getTime() - tagad.getTime());
  const maksimalaisTimeout = 2_147_000_000;
  menesaMainasTaimeris = setTimeout(
    apstradatMenesaMainu,
    Math.min(lidzParbaudei, maksimalaisTimeout)
  );
}

function generetAtkartojumusMenesim() {
  const tagad = new Date();
  const menesaGads = tagad.getFullYear();
  const menesaNumurs = tagad.getMonth();
  const menesaBeigas = jaunaMenesaBeiguDiena(menesaGads, menesaNumurs + 1);
  const menesaBeiguVirkne = `${menesaGads}-${String(menesaNumurs + 1).padStart(2, "0")}-${String(menesaBeigas).padStart(2, "0")}`;
  let izmainits = false;

  const avoti = izdevumi.filter(izdevums =>
    izdevums.avotaId === null &&
    izdevums.atkartot !== "nav"
  );

  avoti.forEach(avots => {
    const sakumaDatums = datumsNoVirknes(avots.datums);
    if (Number.isNaN(sakumaDatums.getTime())) return;

    const sakumaMenesaBeigas = jaunaMenesaBeiguDiena(
      sakumaDatums.getFullYear(),
      sakumaDatums.getMonth() + 1
    );
    const sākumaSakumaDiena = avots.atkartot === "menesis"
      ? sakumaDatums.getDate()
      : null;

    if (avots.atkartot === "nedela") {
      let datumaVirkne = avots.datums;
      while (datumaVirkne <= menesaBeiguVirkne) {
        if (datumaVirkne >= `${menesaGads}-${String(menesaNumurs + 1).padStart(2, "0")}-01`) {
          pievienotAtkartojumu(avots, datumaVirkne);
        }
        datumaVirkne = pieskaititNedelu(datumaVirkne);
      }
    } else {
      let gads = sakumaDatums.getFullYear();
      let menesis = sakumaDatums.getMonth();
      let datumaVirkne = avots.datums;

      while (datumaVirkne <= menesaBeiguVirkne) {
        if (datumaVirkne >= `${menesaGads}-${String(menesaNumurs + 1).padStart(2, "0")}-01`) {
          pievienotAtkartojumu(avots, datumaVirkne);
        }

        menesis += 1;
        if (menesis > 11) {
          menesis = 0;
          gads += 1;
        }
        const menesaBeiguDiena = jaunaMenesaBeiguDiena(gads, menesis + 1);
        const datumaDiena = Math.min(sākumaSakumaDiena, menesaBeiguDiena);
        datumaVirkne = `${gads}-${String(menesis + 1).padStart(2, "0")}-${String(datumaDiena).padStart(2, "0")}`;
      }
    }
  });

  function pievienotAtkartojumu(avots, datumaVirkne) {
    const dzestsPastav = izdevumi.some(izdevums =>
      izdevums.avotaId === avots.id &&
      izdevums.datums === datumaVirkne &&
      izdevums.dzestsAutomatiskis === true
    );
    if (dzestsPastav) return;

    const pastav = izdevumi.some(izdevums =>
      (izdevums.id === avots.id || izdevums.avotaId === avots.id) &&
      izdevums.datums === datumaVirkne &&
      izdevums.dzestsAutomatiskis !== true
    );
    if (pastav) return;

    izdevumi.push({
      id: unikalsId(),
      apraksts: avots.apraksts,
      summaCenti: avots.summaCenti,
      kategorija: avots.kategorija,
      datums: datumaVirkne,
      atkartot: avots.atkartot,
      avotaId: avots.id,
      dzestsAutomatiskis: false
    });
    izmainits = true;
  }

  if (izmainits) {
    saglabatIzdevumus();
  }
}

function atjaunotMenesaKopsavilkumu(menesaPrioritate = null) {
  const menesi = [...new Set(izdevumi
    .filter(izdevums => izdevums.dzestsAutomatiskis !== true)
    .map(izdevums => izdevums.datums.slice(0, 7))
    .filter(Boolean))]
    .sort((a, b) => b.localeCompare(a));

  const ieprieksejais = typeof menesaPrioritate === "string"
    ? menesaPrioritate
    : menesaIzvele.value;
  menesaIzvele.replaceChildren();
  if (menesi.length === 0) {
    kopsavilkumaStatuss.textContent = "Nav izdevumu, ko summēt.";
    kopsavilkumaRindas.replaceChildren();
    return;
  }

  menesi.forEach(menesis => {
    const opcija = document.createElement("option");
    opcija.value = menesis;
    opcija.textContent = menesis;
    menesaIzvele.append(opcija);
  });
  menesaIzvele.value = menesi.includes(ieprieksejais) ? ieprieksejais : menesi[0];
  kopsavilkumaStatuss.textContent = "";

  const atlasitaisMenesis = menesaIzvele.value;
  const menesaIzdevumi = izdevumi.filter(izdevums =>
    izdevums.datums.startsWith(atlasitaisMenesis) &&
    izdevums.dzestsAutomatiskis !== true
  );
  const menesaKopa = menesaIzdevumi.reduce((summa, izdevums) => summa + izdevums.summaCenti, 0);
  const paKategorijam = new Map();

  menesaIzdevumi.forEach(izdevums => {
    const dati = paKategorijam.get(izdevums.kategorija) || { skaits: 0, centi: 0 };
    dati.skaits += 1;
    dati.centi += izdevums.summaCenti;
    paKategorijam.set(izdevums.kategorija, dati);
  });

  const rindas = [...paKategorijam.entries()].sort((a, b) => b[1].centi - a[1].centi);
  kopsavilkumaRindas.replaceChildren();
  rindas.forEach(([kategorija, dati]) => {
    const tr = document.createElement("tr");
    const procenti = menesaKopa === 0 ? 0 : Math.round(dati.centi * 100 / menesaKopa);
    tr.innerHTML = `
      <td></td>
      <td>${dati.skaits}</td>
      <td>${formatetCentrus(dati.centi)}</td>
      <td>${procenti} %</td>`;
    tr.firstElementChild.textContent = kategorija;
    kopsavilkumaRindas.append(tr);
  });
}

function eksportetCSV() {
  const galvene = "Datums;Apraksts;Kategorija;Summa EUR";
  const rindas = izdevumi
    .filter(izdevums => izdevums.dzestsAutomatiskis !== true)
    .map(izdevums => [
    formatetDatumu(izdevums.datums),
    izdevums.apraksts,
    izdevums.kategorija,
    (izdevums.summaCenti / 100).toFixed(2).replace(".", ",")
  ].map(escapeCSV).join(";"));
  const csv = `\uFEFF${[galvene, ...rindas].join("\r\n")}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const saite = document.createElement("a");
  saite.href = url;
  saite.download = `izdevumi-${datumaVirkneEksportam()}.csv`;
  document.body.append(saite);
  saite.click();
  saite.remove();
  URL.revokeObjectURL(url);
}

function escapeCSV(vertiba) {
  const teksts = String(vertiba);
  if (/[";\r\n]/.test(teksts)) {
    return `"${teksts.replace(/"/g, '""')}"`;
  }
  return teksts;
}

function datumaVirkneEksportam() {
  const datums = new Date();
  return `${datums.getFullYear()}-${String(datums.getMonth() + 1).padStart(2, "0")}-${String(datums.getDate()).padStart(2, "0")}`;
}
