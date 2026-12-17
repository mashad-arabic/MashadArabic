// Doğru şıkkın konumu (0 = 1. şık, 1 = 2. şık) için dengeli karıştırma.
// Yalnız Math.random() ile seçilince kısa bir turda aynı şık üst üste 4-5 kez gelebiliyor
// ve öğrenci "doğru cevap hep 1'de" sanıyor. Bu üretici:
//   • aynı konumu en fazla 2 kez üst üste verir,
//   • iki konumun sayısı arasındaki farkı en fazla 2'de tutar
//     (1'de tutulsaydı her çiftin ikincisi tahmin edilebilirdi).
// Saf işlev; tarayıcıda ve Node testinde (tests/secenek-konum.test.mjs) aynı kod çalışır.

// onek: daha önce verilmiş konumlar (tur ortasında sıra uzayınca kaldığı yerden sürdürmek için)
function dengeliKonumlar(adet, rastgele = Math.random, onek = []) {
  const sonuc = [...onek];
  const sayi = [onek.filter((k) => k === 0).length, onek.filter((k) => k === 1).length];
  for (let i = 0; i < adet; i++) {
    let k;
    const n = sonuc.length;
    if (n >= 2 && sonuc[n - 1] === sonuc[n - 2]) k = 1 - sonuc[n - 1]; // üçüncü kez olmasın
    else if (sayi[0] - sayi[1] >= 2) k = 1;                            // denge
    else if (sayi[1] - sayi[0] >= 2) k = 0;
    else k = rastgele() < 0.5 ? 0 : 1;
    sonuc.push(k);
    sayi[k]++;
  }
  return sonuc.slice(onek.length);
}

if (typeof module !== "undefined") module.exports = { dengeliKonumlar };
