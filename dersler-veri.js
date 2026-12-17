// Ders programı: seviye > ünite > ders. Bir ders; harflerden (icerik.js HARFLER), kelimelerden
// (icerik.js KELIMELER) ve video sahnelerinden oluşur. Sahneler ya kendi ürettiğimiz sessiz okuma
// sahneleridir (sahneler.js KENDI_KLIPLER) ya da YouTube klipleridir (data.js KLIPLER).
// sahneler.js'ten sonra yüklenir; menu.js, profil.js ve dersler.js buradaki DersVeri'yi kullanır.
// ÖNEMLİ: Arapça cümleler ve harekeler bir Arapça bilen tarafından kontrol edilmeli.

const DERS_YT = "dinQIb4ZFXY";

// data.js klipleri yüklenirken kopyalanır; Firestore'dan gelen liste (app.js tumKlipler) varsa o önce bakılır
const DERS_ORNEK_KLIPLER = (typeof KLIPLER !== "undefined" ? KLIPLER : []).map((k) => ({ ...k }));

const dersAralik = (on, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${on}${a + i}`);

const DERS_SEVIYELERI = [
  {
    id: "baslangic", no: 1, ad: "Başlangıç",
    uniteler: [
      {
        no: 1, ad: "Alfabe",
        dersler: [
          { id: "1-1", ad: "Harfler: Elif'ten Hı'ya", hedef: "İlk 7 harfi tanı ve sesini öğren.", harfler: dersAralik("h", 1, 7) },
          { id: "1-2", ad: "Harfler: Dal'dan Sad'a", hedef: "Sonraki 7 harfi tanı ve sesini öğren.", harfler: dersAralik("h", 8, 14) },
          { id: "1-3", ad: "Harfler: Dad'dan Kaf'a", hedef: "Üçüncü 7 harfi tanı ve sesini öğren.", harfler: dersAralik("h", 15, 21) },
          { id: "1-4", ad: "Harfler: Kef'ten Ye'ye", hedef: "Son 7 harfi öğren ve alfabeyi tamamla.", harfler: dersAralik("h", 22, 28) }
        ]
      },
      {
        no: 2, ad: "Tanışma",
        dersler: [
          { id: "2-1", ad: "Selamlaşma", hedef: "Selamlaş, teşekkür et ve vedalaş.",
            kelimeler: dersAralik("k", 1, 8), videolar: [{ kendi: "b1" }, { kendi: "b2" }, { kendi: "b5" }] },
          { id: "2-2", ad: "Adın ne, nerelisin?", hedef: "Evet ve hayır de; adını ve nerelisin sorusunu anla.",
            kelimeler: ["k3", "k4"],
            videolar: [
              { youtube: DERS_YT, start: 11.95, end: 13.85 },
              { youtube: DERS_YT, start: 19.05, end: 21.15 },
              { youtube: DERS_YT, start: 23.7, end: 25.9 },
              { youtube: DERS_YT, start: 27.9, end: 32.1 }
            ] },
          { id: "2-3", ad: "Sayılar ve yaş", hedef: "Birden ona kadar say; yaş sorusunu anla.",
            kelimeler: dersAralik("k", 17, 26), videolar: [{ youtube: DERS_YT, start: 34.4, end: 38.6 }] },
          // "Evli misin" sahnesi (44.35) bilerek kullanılmıyor
          { id: "2-4", ad: "Aile", hedef: "Aile üyelerini adlandır.",
            kelimeler: dersAralik("k", 9, 16), videolar: [{ youtube: DERS_YT, start: 4.8, end: 7.9 }, { kendi: "o3" }] }
        ]
      },
      {
        no: 3, ad: "Günlük hayat",
        dersler: [
          { id: "3-1", ad: "Renkler", hedef: "Temel renkleri söyle.", kelimeler: dersAralik("k", 27, 32), videolar: [{ kendi: "o4" }] },
          { id: "3-2", ad: "Yiyecek ve içecek", hedef: "Yiyecek ve içecek adlarını öğren.",
            kelimeler: dersAralik("k", 33, 40), videolar: [{ kendi: "o2" }, { kendi: "o5" }] },
          { id: "3-3", ad: "Günlük hayat", hedef: "Evde ve okulda sık geçen kelimeleri öğren.",
            kelimeler: dersAralik("k", 41, 48), videolar: [{ kendi: "b3" }, { kendi: "b4" }, { kendi: "o1" }] }
        ]
      }
    ]
  }
];

const DersVeri = (() => {
  const SIRA = [];
  DERS_SEVIYELERI.forEach((sv) => sv.uniteler.forEach((u) => u.dersler.forEach((d) => {
    d.no = d.id.replace("-", ".");
    d.tur = d.harfler ? "harf" : "kelime";
    d.unite = u;
    d.seviye = sv;
    SIRA.push(d);
  })));

  const hepsi = () => SIRA;
  const bul = (id) => SIRA.find((d) => d.id === id) || null;

  const canliKlipler = () => (typeof tumKlipler !== "undefined" && Array.isArray(tumKlipler) ? tumKlipler : []);
  const ytBul = (v) => {
    const uygun = (k) => k.youtube && k.youtube === v.youtube && Math.abs(k.start - v.start) <= 0.5;
    return canliKlipler().find(uygun) || DERS_ORNEK_KLIPLER.find(uygun) || null;
  };

  // Dersin oynatılabilir sahneleri; bulunamayanlar atlanır
  function sahneler(d) {
    const sonuc = [];
    (d.videolar || []).forEach((v) => {
      if (v.kendi) {
        const k = (typeof KENDI_KLIPLER !== "undefined" ? KENDI_KLIPLER : []).find((x) => x.kimlik === v.kendi);
        if (k) sonuc.push({ tur: "kendi", kimlik: k.kimlik, video: k.video, arapca: k.arapca, dogru: k.dogru, yanlis: k.yanlis });
      } else if (v.youtube) {
        const k = ytBul(v);
        if (k) sonuc.push({ tur: "youtube", kimlik: `${v.youtube}-${v.start}`, youtube: v.youtube, start: v.start, end: v.end, arapca: k.arapca, dogru: k.dogru, yanlis: k.yanlis });
      }
    });
    return sonuc;
  }

  const adimlar = (d) => (sahneler(d).length ? ["video", "metin", "alistirma"] : ["metin", "alistirma"]);
  const harfler = (d) => (d.harfler || []).map((id) => HARFLER.find((h) => h.id === id)).filter(Boolean);
  const kelimeler = (d) => (d.kelimeler || []).map((id) => KELIMELER.find((k) => k.id === id)).filter(Boolean);
  const sonraki = (d) => SIRA[SIRA.indexOf(d) + 1] || null;

  return { seviyeler: DERS_SEVIYELERI, hepsi, bul, sahneler, adimlar, harfler, kelimeler, sonraki };
})();

if (typeof module !== "undefined") module.exports = { DersVeri, DERS_SEVIYELERI };
