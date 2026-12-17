// Kendi ürettiğimiz dinleme sahneleri (medya/sahneler/*.webm).
// Videolar araclar/sahne-uret.html ile bu dosyadan üretilir; metni değiştirirsen videoyu yeniden üret.
// Şimdilik sessizler: Arapça metin videonun içinde kelime kelime belirir. Ses kaydı eklenince
// (ses alanı) üretici onu da videoya katar.
// ÖNEMLİ: Arapça cümleler ve harekeler bir Arapça bilen tarafından kontrol edilmeli.
//
// Seviyeler: baslangic, orta, yuksek, usta. Konuşanlar çizilmiş karakterlerdir (gerçek kişi değil).

const SEVIYELER_DINLEME = [
  { id: "baslangic", ad: "Başlangıç", aciklama: "Selamlar ve kısa cümleler" },
  { id: "orta",      ad: "Orta",      aciklama: "Kısa günlük diyaloglar" },
  { id: "yuksek",    ad: "Yüksek",    aciklama: "Daha uzun ve hızlı diyaloglar" },
  { id: "usta",      ad: "Usta",      aciklama: "Kısa metinler, ince anlam farkları" }
];

// Konuşan karakterler: renk + Arapça ad (videoda başlık olarak görünür)
const KONUSANLAR = {
  sami:  { ad: "سَامِي", renk: "#3cc2b4" },
  leyla: { ad: "لَيْلَى", renk: "#f4b740" },
  anlatici: { ad: "", renk: "#a9b3d1" }
};

// hiz: kelime başına saniye (yüksek seviyelerde daha hızlı)
const KENDI_SAHNELER = [
  // ---------------- BAŞLANGIÇ ----------------
  { id: "b1", seviye: "baslangic", hiz: 0.75,
    satirlar: [["sami", "صَبَاحُ الْخَيْرِ!"], ["leyla", "صَبَاحُ النُّورِ!"]],
    dogru: "Günaydın! — Sana da günaydın!", yanlis: "İyi geceler! — Sana da iyi geceler!" },
  { id: "b2", seviye: "baslangic", hiz: 0.75,
    satirlar: [["leyla", "شُكْرًا جَزِيلًا."], ["sami", "عَفْوًا."]],
    dogru: "Çok teşekkürler. — Rica ederim.", yanlis: "Özür dilerim. — Önemli değil." },
  { id: "b3", seviye: "baslangic", hiz: 0.8,
    satirlar: [["sami", "هٰذَا كِتَابٌ."]],
    dogru: "Bu bir kitap.", yanlis: "Bu bir kalem." },
  { id: "b4", seviye: "baslangic", hiz: 0.8,
    satirlar: [["leyla", "الْبَيْتُ كَبِيرٌ."]],
    dogru: "Ev büyük.", yanlis: "Ev küçük." },
  { id: "b5", seviye: "baslangic", hiz: 0.75,
    satirlar: [["sami", "مَعَ السَّلَامَةِ، إِلَى اللِّقَاءِ."]],
    dogru: "Güle güle, görüşmek üzere.", yanlis: "Hoş geldin, buyur otur." },

  // ---------------- ORTA ----------------
  { id: "o1", seviye: "orta", hiz: 0.6,
    satirlar: [["leyla", "أَيْنَ الْمَدْرَسَةُ؟"], ["sami", "الْمَدْرَسَةُ قَرِيبَةٌ مِنَ الْبَيْتِ."]],
    dogru: "Okul nerede? — Okul eve yakın.", yanlis: "Okul ne zaman açılıyor? — Okul yarın açılıyor." },
  { id: "o2", seviye: "orta", hiz: 0.6,
    satirlar: [["sami", "مَاذَا تَشْرَبِينَ؟"], ["leyla", "أَشْرَبُ شَايًا بِالْحَلِيبِ."]],
    dogru: "Ne içersin? — Sütlü çay içerim.", yanlis: "Ne yersin? — Pirinçli et yerim." },
  { id: "o3", seviye: "orta", hiz: 0.6,
    satirlar: [["leyla", "كَمْ أَخًا عِنْدَكَ؟"], ["sami", "عِنْدِي أَخَوَانِ وَأُخْتٌ وَاحِدَةٌ."]],
    dogru: "Kaç erkek kardeşin var? — İki erkek kardeşim ve bir kız kardeşim var.",
    yanlis: "Kaç kız kardeşin var? — Üç kız kardeşim var." },
  { id: "o4", seviye: "orta", hiz: 0.6,
    satirlar: [["sami", "مَا لَوْنُ سَيَّارَتِكِ؟"], ["leyla", "سَيَّارَتِي زَرْقَاءُ."]],
    dogru: "Arabanın rengi ne? — Arabam mavi.", yanlis: "Araban nerede? — Arabam evde." },
  { id: "o5", seviye: "orta", hiz: 0.6,
    satirlar: [["leyla", "هَلْ تُحِبُّ الْقَهْوَةَ؟"], ["sami", "لَا، أُحِبُّ الشَّايَ."]],
    dogru: "Kahveyi sever misin? — Hayır, çayı severim.", yanlis: "Kahve ister misin? — Evet, lütfen." },

  // ---------------- YÜKSEK ----------------
  { id: "y1", seviye: "yuksek", hiz: 0.45,
    satirlar: [["leyla", "أَسْتَيْقِظُ فِي السَّاعَةِ السَّادِسَةِ، ثُمَّ أَذْهَبُ إِلَى الْمَدْرَسَةِ بِالْحَافِلَةِ."]],
    dogru: "Saat altıda uyanırım, sonra otobüsle okula giderim.",
    yanlis: "Saat yedide uyanırım, sonra yürüyerek okula giderim." },
  { id: "y2", seviye: "yuksek", hiz: 0.45,
    satirlar: [["leyla", "لِمَاذَا تَأَخَّرْتَ الْيَوْمَ؟"], ["sami", "لِأَنَّ الْحَافِلَةَ كَانَتْ مُزْدَحِمَةً جِدًّا."]],
    dogru: "Bugün neden geç kaldın? — Çünkü otobüs çok kalabalıktı.",
    yanlis: "Bugün neden erken geldin? — Çünkü otobüs boştu." },
  { id: "y3", seviye: "yuksek", hiz: 0.45,
    satirlar: [["leyla", "مَاذَا فَعَلْتَ فِي عُطْلَةِ نِهَايَةِ الْأُسْبُوعِ؟"], ["sami", "زُرْتُ جَدِّي، وَلَعِبْنَا كُرَةَ الْقَدَمِ."]],
    dogru: "Hafta sonu tatilinde ne yaptın? — Dedemi ziyaret ettim, futbol oynadık.",
    yanlis: "Hafta sonu ne yapacaksın? — Dedemi ziyaret edeceğim." },
  { id: "y4", seviye: "yuksek", hiz: 0.45,
    satirlar: [["sami", "هَلْ يُمْكِنُ أَنْ تُسَاعِدِينِي فِي وَاجِبِ الرِّيَاضِيَّاتِ؟"], ["leyla", "طَبْعًا، بَعْدَ الدَّرْسِ."]],
    dogru: "Matematik ödevimde bana yardım edebilir misin? — Tabii, dersten sonra.",
    yanlis: "Matematik dersi ne zaman? — Teneffüsten sonra." },
  { id: "y5", seviye: "yuksek", hiz: 0.45,
    satirlar: [["leyla", "كَيْفَ كَانَ الِامْتِحَانُ؟"], ["sami", "كَانَ صَعْبًا قَلِيلًا، لٰكِنِّي أَجَبْتُ عَنْ كُلِّ الْأَسْئِلَةِ."]],
    dogru: "Sınav nasıldı? — Biraz zordu ama bütün sorulara cevap verdim.",
    yanlis: "Sınav nasıldı? — Kolaydı ama hiçbir soruya cevap veremedim." },

  // ---------------- USTA ----------------
  { id: "u1", seviye: "usta", hiz: 0.4,
    satirlar: [["anlatici", "تَعِيشُ لَيْلَى فِي مَدِينَةٍ كَبِيرَةٍ. تَذْهَبُ إِلَى الْمَدْرَسَةِ مَشْيًا لِأَنَّهَا قَرِيبَةٌ، لٰكِنَّهَا تَرْكَبُ الْحَافِلَةَ عِنْدَمَا تُمْطِرُ."]],
    dogru: "Leyla okula yürüyerek gider; yağmur yağınca otobüse biner.",
    yanlis: "Leyla okula otobüsle gider; yağmur yağınca yürür." },
  { id: "u2", seviye: "usta", hiz: 0.4,
    satirlar: [["anlatici", "كَانَ سَامِي يُرِيدُ أَنْ يَشْتَرِيَ كِتَابًا، لٰكِنَّ الْمَكْتَبَةَ كَانَتْ مُغْلَقَةً، فَاسْتَعَارَهُ مِنْ صَدِيقِهِ."]],
    dogru: "Sami kitabı satın alamadı, arkadaşından ödünç aldı.",
    yanlis: "Sami kitabı kitapçıdan satın aldı ve arkadaşına ödünç verdi." },
  { id: "u3", seviye: "usta", hiz: 0.4,
    satirlar: [["leyla", "لَا أَشْرَبُ الْقَهْوَةَ فِي الْمَسَاءِ، لِأَنَّهَا تَمْنَعُنِي مِنَ النَّوْمِ."]],
    dogru: "Akşamları kahve içmem, çünkü uyumamı engelliyor.",
    yanlis: "Akşamları kahve içerim, çünkü uyumama yardım ediyor." },
  { id: "u4", seviye: "usta", hiz: 0.4,
    satirlar: [["anlatici", "نَسِيَ أَخِي مِفْتَاحَ الْبَيْتِ، فَانْتَظَرَ أُمَّنَا أَمَامَ الْبَابِ سَاعَةً كَامِلَةً."]],
    dogru: "Kardeşim evin anahtarını unuttu ve annemizi kapının önünde tam bir saat bekledi.",
    yanlis: "Kardeşim evin anahtarını kaybetti ve annemiz onu bir saat boyunca aradı." },
  { id: "u5", seviye: "usta", hiz: 0.38,
    satirlar: [["anlatici", "يَقُولُ الْمُعَلِّمُ إِنَّ تَعَلُّمَ لُغَةٍ جَدِيدَةٍ يَحْتَاجُ إِلَى صَبْرٍ، وَإِنَّ التَّكْرَارَ الْيَوْمِيَّ أَهَمُّ مِنَ الدِّرَاسَةِ الطَّوِيلَةِ مَرَّةً وَاحِدَةً."]],
    dogru: "Öğretmen, yeni bir dil öğrenmenin sabır istediğini, her gün tekrarın bir kerelik uzun çalışmadan daha önemli olduğunu söylüyor.",
    yanlis: "Öğretmen, bir kerelik uzun çalışmanın her gün tekrardan daha önemli olduğunu söylüyor." }
];

// Bir sahnenin süresi (sn): giriş 0.8 + kelimeler + satır arası 0.6 + son bekleme 1.6
function sahneSuresi(s) {
  const kelime = s.satirlar.reduce((t, [, ar]) => t + ar.split(/\s+/).length, 0);
  return Math.round((0.8 + kelime * s.hiz + (s.satirlar.length - 1) * 0.6 + 1.6) * 10) / 10;
}

// Oyunun anladığı klip biçimine çevir (data.js KLIPLER ile aynı alanlar + seviye, sessiz)
const KENDI_KLIPLER = KENDI_SAHNELER.map((s) => ({
  kimlik: s.id,
  seviye: s.seviye,
  video: `medya/sahneler/${s.id}.webm`,
  start: 0,
  end: Math.max(0.5, sahneSuresi(s) - 0.15), // son karede (metnin tamamı) durur
  arapca: s.satirlar.map(([, ar]) => ar).join(" "),
  dogru: s.dogru,
  yanlis: s.yanlis,
  sessiz: true
}));

if (typeof module !== "undefined") module.exports = { SEVIYELER_DINLEME, KONUSANLAR, KENDI_SAHNELER, KENDI_KLIPLER, sahneSuresi };
