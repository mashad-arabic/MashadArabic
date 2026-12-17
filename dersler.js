// Dersler listesi (#dersler) ve ders sayfası (#ders/<no>/<adım>).
// Veri dersler-veri.js'ten (DersVeri), ilerleme profil.js'ten (Profil), eşleştirme mantığı
// bolumler.js'ten (window.EslestirmeOturumu), yönlendirme menu.js'ten (rota-degisti olayı) gelir.
// Bir ders: Video (varsa) > Metin > Alıştırma. Hepsi menu.js'in açtığı iki bölümde çizilir.

(() => {
  const $ = (id) => document.getElementById(id);
  const liste = $("dersListe");
  const icerik = $("dersIcerik");
  const ADIM_AD = { video: "Video", metin: "Metin", alistirma: "Alıştırma" };
  const DERS_PUANI = 10;
  const YT_ZAMAN_ASIMI = 10000;

  // ---------- Küçük yardımcılar ----------
  function h(etiket, ozellik, ...cocuklar) {
    const e = document.createElement(etiket);
    for (const [k, v] of Object.entries(ozellik || {})) {
      if (v === false || v == null) continue;
      if (k === "sinif") e.className = v;
      else if (k === "metin") e.textContent = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    e.append(...cocuklar.filter((c) => c != null && c !== false));
    return e;
  }

  const SIMGELER = {
    onay: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.2 9.5"/>',
    bos: '<circle cx="12" cy="12" r="9"/>',
    yarim: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" class="dolu"/>',
    oynat: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 9.2v5.6l4.8-2.8z" class="dolu"/>',
    geri: '<path d="M15 5l-7 7 7 7"/>',
    ses: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" class="dolu"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/>'
  };
  function simge(ad) {
    const s = h("span", { sinif: "k-simge", "aria-hidden": "true" });
    s.innerHTML = `<svg viewBox="0 0 24 24">${SIMGELER[ad]}</svg>`;
    return s;
  }

  function karistir(dizi) {
    const d = [...dizi];
    for (let i = d.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [d[i], d[j]] = [d[j], d[i]];
    }
    return d;
  }

  function puanVer(miktar) {
    Profil.puanEkle(miktar);
    if (typeof artisGoster === "function") artisGoster(`+${miktar}`);
  }

  // Ders sayfasından çıkınca/adım değişince kapatılacak şeyler (zamanlayıcı, video, eşleştirme sayacı)
  let temizlikler = [];
  function dersiTemizle() {
    temizlikler.forEach((f) => { try { f(); } catch {} });
    temizlikler = [];
    icerik.querySelectorAll("video").forEach((v) => { v.pause(); v.removeAttribute("src"); v.load(); });
    icerik.replaceChildren();
  }

  // ---------- Dersler listesi ----------
  function durumBul(d, tamam, sonId) {
    if (tamam.has(d.id)) return { sinif: "durum-tamam", ad: "Tamamlandı", ikon: "onay" };
    if (sonId === d.id) return { sinif: "durum-devam", ad: "Devam ediyorsun", ikon: "yarim" };
    return { sinif: "durum-yok", ad: "Başlamadın", ikon: "bos" };
  }

  function listeCiz(odakla) {
    const p = Profil.veri();
    const tamam = new Set(p.dersTamam || []);
    const sonId = p.sonDers && p.sonDers.id;
    const ilerleme = Profil.dersIlerleme();

    const bas = h("div", { sinif: "bolum-bas" },
      h("div", null,
        h("h1", { id: "bDersler", tabindex: "-1", metin: "Dersler" }),
        h("p", { metin: "Harflerden başla. Her ders kısa: video, metin, alıştırma." })),
      h("div", { sinif: "bolum-sayi" },
        h("b", { metin: String(ilerleme.tamam) }), ` / ${ilerleme.toplam}`,
        h("small", { metin: "ders tamam" })));

    const bloklar = DersVeri.seviyeler.map((sv) => {
      const blok = h("section", { sinif: "ders-seviye", "aria-labelledby": `sv-${sv.id}` },
        h("h2", { id: `sv-${sv.id}`, metin: `Seviye ${sv.no}: ${sv.ad}` }));
      sv.uniteler.forEach((u) => {
        const biten = u.dersler.filter((d) => tamam.has(d.id)).length;
        const yuzde = Math.round((biten / u.dersler.length) * 100);
        const cubuk = h("div", { sinif: "ilerleme-ince", role: "progressbar", "aria-label": `${u.ad} ilerlemesi`,
          "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(yuzde) }, h("i"));
        cubuk.firstElementChild.style.width = `${yuzde}%`;
        const sirali = h("ol", { sinif: "ders-liste" }, ...u.dersler.map((d) => {
          const durum = durumBul(d, tamam, sonId);
          const video = DersVeri.sahneler(d).length;
          return h("li", null,
            h("a", { sinif: "ders-satir", href: `#ders/${d.id}` },
              h("span", { sinif: "ders-no", metin: d.no }),
              h("span", { sinif: "ders-metin" },
                h("span", { sinif: "ders-ad", metin: d.ad }),
                h("span", { sinif: "ders-hedef", metin: d.hedef })),
              video ? h("span", { sinif: "video-isaret" }, simge("oynat"), " Video") : null,
              h("span", { sinif: `ders-durum ${durum.sinif}` }, simge(durum.ikon), ` ${durum.ad}`)));
        }));
        blok.append(h("section", { sinif: "unite", "aria-labelledby": `u-${sv.no}-${u.no}` },
          h("header", { sinif: "unite-bas" },
            h("h3", { id: `u-${sv.no}-${u.no}`, metin: `${u.no}. ${u.ad}` }),
            h("span", { sinif: "unite-ilerleme", metin: `${biten}/${u.dersler.length} ders` }),
            cubuk),
          sirali));
      });
      return blok;
    });

    liste.replaceChildren(bas, ...bloklar);
    if (odakla) $("bDersler").focus({ preventScroll: true });
  }

  // ---------- Ders sayfası ----------
  let gorunen = { id: null, adim: null };

  function dersCiz(id, adim, odakla) {
    const d = DersVeri.bul(id);
    if (!d) return;
    const adimlar = DersVeri.adimlar(d);
    if (!adimlar.includes(adim)) adim = adimlar[0];
    const ayniDers = gorunen.id === id;
    dersiTemizle();
    gorunen = { id, adim };
    Profil.sonDersAyarla(id, adim);
    document.title = `${d.no} ${d.ad} · Mashad Arabic`;

    const tamam = (Profil.veri().dersTamam || []).includes(id);
    const adimNav = h("nav", { "aria-label": "Ders adımları" },
      h("ol", { sinif: "ders-adimlar", style: `--adim-sayisi:${adimlar.length}` }, ...adimlar.map((a, i) => {
        const bu = a === adim;
        const bag = h("a", { sinif: `ders-adim${tamam ? " tamam" : ""}`, href: `#ders/${id}/${a}`, "aria-current": bu ? "step" : false },
          h("span", { sinif: "adim-no" }, tamam ? simge("onay") : String(i + 1)),
          ADIM_AD[a], tamam ? h("span", { sinif: "gizli-metin", metin: " (tamam)" }) : null);
        return h("li", null, bag);
      })));

    const panelBaslik = h("h2", { id: "panelBaslik", tabindex: "-1", metin: ADIM_AD[adim] });
    const govde = h("div", { sinif: "ders-govde" });
    const panel = h("section", { sinif: "ders-panel", "aria-labelledby": "panelBaslik" }, panelBaslik, govde);
    const baslik = h("h1", { id: "dersBaslik", tabindex: "-1" }, h("span", { sinif: "ders-no", metin: d.no }), ` ${d.ad}`);

    icerik.replaceChildren(
      h("div", { sinif: "ders-sayfa" },
        h("a", { sinif: "ders-geri", href: "#dersler" }, simge("geri"), " Dersler"),
        baslik,
        h("p", { sinif: "ders-hedef-yazi", metin: d.hedef }),
        adimNav, panel, altGezinme(d, adim, adimlar)));

    if (adim === "video") videoPaneli(d, govde);
    else if (adim === "metin") metinPaneli(d, govde);
    else alistirmaPaneli(d, govde);

    if (odakla) (ayniDers ? panelBaslik : baslik).focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  // Alt gezinme: Önceki adım / Sonraki adım; son adımda Dersi bitir ve Sonraki ders
  function altGezinme(d, adim, adimlar) {
    const i = adimlar.indexOf(adim);
    const son = i === adimlar.length - 1;
    const git = (a) => { location.hash = `#ders/${d.id}/${a}`; };
    const onceki = h("button", { type: "button", sinif: "ok", metin: "Önceki adım", disabled: i === 0, "aria-disabled": i === 0 ? "true" : false });
    onceki.addEventListener("click", () => git(adimlar[i - 1]));
    const alt = h("div", { sinif: "ders-alt" });
    const durum = h("p", { sinif: "ders-alt-durum", role: "status" });

    const bittiGoster = (mesaj) => {
      durum.textContent = mesaj;
      const sonraki = DersVeri.sonraki(d);
      const bag = sonraki
        ? h("a", { sinif: "ok ana", href: `#ders/${sonraki.id}`, metin: `Sonraki ders: ${sonraki.no} ${sonraki.ad}` })
        : h("a", { sinif: "ok ana", href: "#dersler", metin: "Tüm dersler" });
      alt.replaceChildren(durum, onceki, bag);
      return bag;
    };

    if (!son) {
      const ileri = h("button", { type: "button", sinif: "ok ana", metin: "Sonraki adım" });
      ileri.addEventListener("click", () => git(adimlar[i + 1]));
      alt.append(onceki, ileri);
    } else if ((Profil.veri().dersTamam || []).includes(d.id)) {
      bittiGoster("Bu dersi tamamladın.");
    } else {
      const bitir = h("button", { type: "button", sinif: "ok ana", metin: "Dersi bitir" });
      bitir.addEventListener("click", () => {
        const ilk = Profil.dersTamamla(d.id);
        if (ilk) puanVer(DERS_PUANI);
        // Adım numaralarındaki onaylar için başlıkları da tazele
        document.querySelectorAll(".ders-adim").forEach((a) => a.classList.add("tamam"));
        bittiGoster(ilk ? `Ders tamamlandı. +${DERS_PUANI} puan kazandın.` : "Bu dersi tamamladın.").focus();
      });
      alt.append(onceki, bitir);
    }
    return alt;
  }

  // ----- Video adımı -----
  function videoPaneli(d, govde) {
    const sahneler = DersVeri.sahneler(d);
    let secili = 0;
    const alan = h("div", { sinif: "ders-video" });
    const ar = h("p", { sinif: "sahne-ar", lang: "ar", dir: "rtl" });
    const tr = h("p", { sinif: "sahne-tr" });
    const not = h("p", { sinif: "ders-not" });
    const secici = sahneler.length > 1
      ? h("div", { sinif: "cipler sahne-sec", role: "group", "aria-label": "Sahne seçimi" }) : null;
    const metneGec = h("button", { type: "button", sinif: "ok", metin: "Metne geç" });
    metneGec.addEventListener("click", () => { location.hash = `#ders/${d.id}/metin`; });

    function durumYaz(mesaj) {
      alan.replaceChildren(h("div", { sinif: "video-durum", role: "status" }, h("p", { metin: mesaj })));
    }

    function sahneGoster(i) {
      secili = i;
      const s = sahneler[i];
      temizlikler.forEach((f) => { try { f(); } catch {} });
      temizlikler = [];
      alan.querySelectorAll("video").forEach((v) => { v.pause(); v.removeAttribute("src"); v.load(); });
      alan.replaceChildren();
      secici?.querySelectorAll(".cip").forEach((b, k) => {
        b.classList.toggle("aktif", k === i);
        b.setAttribute("aria-pressed", String(k === i));
      });
      ar.textContent = s.arapca;
      tr.textContent = s.dogru;

      if (s.tur === "kendi") {
        const v = h("video", { controls: true, playsinline: true, preload: "metadata", "aria-label": `Sahne ${i + 1}` });
        v.src = typeof oynatilabilirAdres === "function" ? oynatilabilirAdres(s.video) : s.video;
        v.addEventListener("error", () => durumYaz("Video açılmadı. Metinle devam edebilirsin."));
        alan.append(v);
        not.textContent = "Sessiz okuma sahnesi: Arapça cümle videonun içinde kelime kelime belirir.";
        not.hidden = false;
      } else {
        not.hidden = true;
        youtubeAlani(s, i);
      }
    }

    function youtubeAlani(s, i) {
      if (navigator.onLine === false) {
        durumYaz("Video açılmadı. Okul ağı YouTube'u engelliyor olabilir. Metinle devam edebilirsin.");
        return;
      }
      const kapak = h("img", { sinif: "ders-kapak", src: `https://i.ytimg.com/vi/${s.youtube}/hqdefault.jpg`,
        alt: `Sahne ${i + 1} için video kapak resmi`, loading: "lazy", decoding: "async" });
      const oynat = h("button", { type: "button", sinif: "ok ana ders-oynat" }, simge("oynat"), " Videoyu oynat");
      const zaman = setTimeout(basarisiz, YT_ZAMAN_ASIMI);
      temizlikler.push(() => clearTimeout(zaman));
      function basarisiz() {
        clearTimeout(zaman);
        durumYaz("Video açılmadı. Okul ağı YouTube'u engelliyor olabilir. Metinle devam edebilirsin.");
      }
      const kapakYuklendi = () => clearTimeout(zaman);
      kapak.addEventListener("load", kapakYuklendi);
      kapak.addEventListener("error", basarisiz);
      oynat.addEventListener("click", () => {
        clearTimeout(zaman);
        // Oynatmaya geçildi: geç gelen kapak hatası iframe'in yerine mesaj koymasın
        kapak.removeEventListener("load", kapakYuklendi);
        kapak.removeEventListener("error", basarisiz);
        const adres = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(s.youtube)}`
          + `?start=${Math.floor(s.start)}&end=${Math.ceil(s.end)}&rel=0&playsinline=1&autoplay=1`;
        const cerceve = h("iframe", { src: adres, title: `Sahne ${i + 1}: ${d.no} ${d.ad}`,
          allow: "autoplay; encrypted-media; picture-in-picture", allowfullscreen: true,
          referrerpolicy: "strict-origin-when-cross-origin" });
        alan.replaceChildren(cerceve);
        cerceve.focus();
      });
      alan.append(kapak, h("div", { sinif: "ders-oynat-yeri" }, oynat));
    }

    if (secici) {
      sahneler.forEach((_, i) => {
        const b = h("button", { type: "button", sinif: "cip", metin: `Sahne ${i + 1}` });
        b.addEventListener("click", () => sahneGoster(i));
        secici.append(b);
      });
    }

    govde.append(...[secici, alan, not, h("div", { sinif: "sahne-metin" }, ar, tr), h("div", { sinif: "ders-eylem" }, metneGec)].filter(Boolean));
    sahneGoster(0);
  }

  // ----- Metin adımı -----
  const sesVarMi = () => !!(window.Ses && Ses.hazir && Ses.hazir());

  function isaretDugmesi(acik, kelimeMi, etiketSonu) {
    const b = h("button", { type: "button", sinif: "ok isaret-dugme" });
    const yaz = (a) => {
      b.setAttribute("aria-pressed", String(a));
      b.classList.toggle("tamam", a);
      b.setAttribute("aria-label", `${kelimeMi ? (a ? "Biliyorsun" : "Biliyorum") : (a ? "Öğrendin" : "Öğrendim")}: ${etiketSonu}`);
      b.replaceChildren(...(a ? [simge("onay")] : []), kelimeMi ? (a ? " Biliyorsun" : "Biliyorum") : (a ? " Öğrendin" : "Öğrendim"));
    };
    yaz(acik);
    return { dugme: b, yaz };
  }

  function dinleDugmesi(arapca) {
    const b = h("button", { type: "button", sinif: "dinle", "data-ses": "", "aria-label": `Dinle: ${arapca}` }, simge("ses"));
    b.hidden = !sesVarMi();
    b.addEventListener("click", () => { if (window.Ses) Ses.oku(arapca); });
    return b;
  }

  function metinPaneli(d, govde) {
    if (!DersVeri.sahneler(d).length) {
      govde.append(h("p", { sinif: "ders-not", metin: "Bu derste video yok. Kartlarla başla." }));
    }
    const p = Profil.veri();
    const ogeler = [];

    if (d.tur === "harf") {
      const ogrenilen = new Set(p.harfOgrenilen || []);
      DersVeri.harfler(d).forEach((hf) => {
        const { dugme, yaz } = isaretDugmesi(ogrenilen.has(hf.id), false, hf.ad);
        dugme.addEventListener("click", () => {
          const acik = !(Profil.veri().harfOgrenilen || []).includes(hf.id);
          if (Profil.harfIsaretle(hf.id, acik)) puanVer(2);
          yaz(acik);
        });
        ogeler.push(h("li", { sinif: "metin-satir" },
          h("div", { sinif: "metin-govde" },
            h("span", { sinif: "metin-ar", lang: "ar", dir: "rtl", metin: hf.harf }),
            h("span", { sinif: "metin-tr", metin: hf.ad }),
            h("span", { sinif: "metin-okunus", metin: `Sesi: ${hf.ses}` }),
            h("span", { sinif: "metin-ornek" }, "Örnek: ",
              h("bdi", { lang: "ar", dir: "rtl", metin: hf.ornek }), ` (${hf.ornekOkunus}, ${hf.ornekTr})`)),
          h("div", { sinif: "metin-islem" }, dinleDugmesi(hf.ornek), dugme)));
      });
    } else {
      const bilinen = new Set(p.kelimeBilinen || []);
      DersVeri.kelimeler(d).forEach((k) => {
        const { dugme, yaz } = isaretDugmesi(bilinen.has(k.id), true, k.tr);
        dugme.addEventListener("click", () => {
          const acik = !(Profil.veri().kelimeBilinen || []).includes(k.id);
          if (Profil.kelimeIsaretle(k.id, acik)) puanVer(5);
          yaz(acik);
        });
        ogeler.push(h("li", { sinif: "metin-satir" },
          h("div", { sinif: "metin-govde" },
            h("span", { sinif: "metin-ar", lang: "ar", dir: "rtl", metin: k.ar }),
            h("span", { sinif: "metin-okunus", metin: k.okunus }),
            h("span", { sinif: "metin-tr", metin: k.tr })),
          h("div", { sinif: "metin-islem" }, dinleDugmesi(k.ar), dugme)));
      });
    }
    govde.append(h("ul", { sinif: "metin-liste" }, ...ogeler));
  }

  // ----- Alıştırma adımı -----
  // Tek soru gösteren küçük bileşen: istem, şıklar, geri bildirim, sonraki soru, özet
  function soruBlogu(baslik, aciklama, sorular, yeniden) {
    const kap = h("section", { sinif: "alistirma-blok" }, h("h3", { metin: baslik }));
    if (aciklama) kap.append(h("p", { sinif: "soluk-yazi", metin: aciklama }));
    const alan = h("div", { sinif: "soru-alan" });
    kap.append(alan);
    let no = 0, dogru = 0;

    function soruGoster() {
      const s = sorular[no];
      const durum = h("p", { sinif: "soru-durum", role: "status" });
      const sonraki = h("button", { type: "button", sinif: "ok ana", hidden: true,
        metin: no === sorular.length - 1 ? "Sonucu gör" : "Sonraki soru" });
      const sikGrup = h("div", { sinif: `test-secenekler ders-secenekler${s.uzun ? " uzun" : ""}`, role: "group", "aria-label": "Seçenekler" });
      const dugmeler = s.secenekler.map((o) => {
        const b = h("button", { type: "button", sinif: "test-sec", metin: o.metin });
        b.addEventListener("click", () => {
          dugmeler.forEach((x, i) => {
            x.disabled = true;
            if (s.secenekler[i].dogru) x.classList.add("dogru");
            else if (x === b) x.classList.add("yanlis");
            else x.classList.add("soluk");
          });
          if (o.dogru) { dogru++; durum.textContent = "Doğru."; durum.className = "soru-durum dogru-yazi"; }
          else {
            durum.textContent = `Yanlış, doğrusu: ${s.secenekler.find((x) => x.dogru).metin}`;
            durum.className = "soru-durum yanlis-yazi";
          }
          sonraki.hidden = false;
          sonraki.focus();
        });
        return b;
      });
      sikGrup.append(...dugmeler);
      sonraki.addEventListener("click", () => { no++; if (no < sorular.length) soruGoster(); else ozet(); });
      alan.replaceChildren(
        h("p", { sinif: "soru-sayac", metin: `Soru ${no + 1} / ${sorular.length}` }),
        s.istem, sikGrup, durum, sonraki);
    }

    function ozet() {
      const tekrar = h("button", { type: "button", sinif: "ok", metin: "Yeniden dene" });
      tekrar.addEventListener("click", yeniden);
      alan.replaceChildren(
        h("p", { sinif: "soru-ozet", role: "status", metin: `${sorular.length} sorudan ${dogru} doğru.` }), tekrar);
    }

    soruGoster();
    return kap;
  }

  function eslestirmeBlogu(kelimeler) {
    const ar = h("div", { sinif: "es-sutun" });
    const trk = h("div", { sinif: "es-sutun" });
    const sure = h("span", { metin: "0,0" });
    const hata = h("span", { metin: "0" });
    const sonuc = h("p", { sinif: "es-sonuc-ders", role: "status", hidden: true });
    const yeni = h("button", { type: "button", sinif: "ok", metin: "Yeni tur" });
    const sec = (sn) => sn.toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    let oturum = null;

    function tur() {
      oturum?.durdur();
      sonuc.hidden = true;
      oturum = EslestirmeOturumu(ar, trk, karistir(kelimeler).slice(0, 5), {
        sure: (sn) => { sure.textContent = sec(sn); },
        hata: (n) => { hata.textContent = String(n); },
        bitti: ({ sure: sn, hata: hh }) => {
          sonuc.textContent = `${sec(sn)} saniyede, ${hh} hatayla bitirdin.`;
          sonuc.hidden = false;
        }
      }, 0); // dersin puanı ders bitince verilir; Eşleştirme bölümünün rekoru etkilenmez
    }
    yeni.addEventListener("click", tur);
    temizlikler.push(() => oturum?.durdur());
    tur();

    return h("section", { sinif: "alistirma-blok" },
      h("h3", { metin: "Eşleştirme" }),
      h("p", { sinif: "soluk-yazi", metin: "Soldaki Arapça kelimeyi sağdaki Türkçe karşılığıyla eşleştir." }),
      h("div", { sinif: "eslestirme" }, ar, trk),
      sonuc,
      h("div", { sinif: "es-alt" }, h("span", { sinif: "es-sure" }, sure, " sn · ", hata, " hata"), yeni));
  }

  function sahneSorulari(d) {
    const sahneler = DersVeri.sahneler(d).slice(0, 3);
    const konum = dengeliKonumlar(sahneler.length);
    return sahneler.map((s, i) => {
      const iki = konum[i] === 0 ? [s.dogru, s.yanlis] : [s.yanlis, s.dogru];
      return {
        uzun: true,
        istem: h("div", { sinif: "soru-istem" },
          h("p", { sinif: "soru-ar", lang: "ar", dir: "rtl", metin: s.arapca }),
          h("p", { sinif: "soru-metin", metin: "Bu cümle ne diyor?" })),
        secenekler: iki.map((metin) => ({ metin, dogru: metin === s.dogru }))
      };
    });
  }

  function harfSorulari(d) {
    return karistir(DersVeri.harfler(d)).slice(0, 7).map((hf) => {
      const yanlislar = karistir(HARFLER.filter((x) => x !== hf)).slice(0, 3);
      return {
        istem: h("div", { sinif: "soru-istem harf-istem" },
          h("span", { sinif: "test-harf", lang: "ar", metin: hf.harf }),
          h("p", { sinif: "soru-metin", metin: "Bu harfin adı ne?" })),
        secenekler: karistir([hf, ...yanlislar]).map((x) => ({ metin: x.ad, dogru: x === hf }))
      };
    });
  }

  function alistirmaPaneli(d, govde) {
    if (d.tur === "kelime") {
      const kelimeler = DersVeri.kelimeler(d);
      if (kelimeler.length) govde.append(eslestirmeBlogu(kelimeler));
      if (DersVeri.sahneler(d).length) {
        const kur = () => {
          const yeniBlok = soruBlogu("Sahne sorusu", "Sahnelerde gördüğün cümlenin anlamını seç.", sahneSorulari(d), kur);
          blok.replaceWith(yeniBlok);
          blok = yeniBlok;
        };
        let blok = soruBlogu("Sahne sorusu", "Sahnelerde gördüğün cümlenin anlamını seç.", sahneSorulari(d), kur);
        govde.append(blok);
      }
    } else {
      const kur = () => {
        const yeniBlok = soruBlogu("Harf sorusu", "Harfe bak, adını seç.", harfSorulari(d), kur);
        blok.replaceWith(yeniBlok);
        blok = yeniBlok;
      };
      let blok = soruBlogu("Harf sorusu", "Harfe bak, adını seç.", harfSorulari(d), kur);
      govde.append(blok);
    }
    govde.append(h("p", { sinif: "ders-not", metin: "Hazır olunca Dersi bitir düğmesine bas." }));
  }

  // ---------- Yönlendirme ----------
  let ilkYukleme = true;
  function rotaIsle(rota) {
    const odakla = !ilkYukleme;
    ilkYukleme = false;
    if (rota.ad === "dersler") {
      dersiTemizle();
      gorunen = { id: null, adim: null };
      listeCiz(odakla);
    } else if (rota.ad === "ders") {
      dersCiz(rota.parca[1], rota.parca[2], odakla);
    } else {
      dersiTemizle(); // başka bölümde video çalmasın
      gorunen = { id: null, adim: null };
    }
  }

  document.addEventListener("rota-degisti", (e) => rotaIsle(e.detail));
  // İlerleme değişince (ör. hesaptan profil gelince) liste güncel kalsın
  document.addEventListener("profil-degisti", () => {
    if (document.body.dataset.gorunum === "dersler") listeCiz(false);
  });
  document.addEventListener("ses-degisti", () => {
    icerik.querySelectorAll(".dinle").forEach((b) => { b.hidden = !sesVarMi(); });
  });

  rotaIsle(window.Rota ? Rota.guncel() : { ad: "ana", parca: ["ana"] });
})();
