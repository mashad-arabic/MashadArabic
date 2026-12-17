// Çalıştır: node tests/secenek-konum.test.mjs
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { dengeliKonumlar } = createRequire(import.meta.url)("../secenek-konum.js");

const enUzunSeri = (d) => d.reduce((a, k, i) => { a.run = i && d[i - 1] === k ? a.run + 1 : 1; a.max = Math.max(a.max, a.run); return a; }, { run: 0, max: 0 }).max;

// 1) 200 soruda dağılım yarı yarıya, üst üste en fazla 2
for (let deneme = 0; deneme < 500; deneme++) {
  const d = dengeliKonumlar(200);
  const bir = d.filter((k) => k === 0).length;
  assert.ok(Math.abs(bir - 100) <= 2, `dağılım bozuk: ${bir}/200`);
  assert.ok(enUzunSeri(d) <= 2, `seri çok uzun: ${enUzunSeri(d)}`);
}
// 2) Kısa turda (7 soru) da 3'ten fazla aynı konum yok, iki konum da çıkıyor
for (let deneme = 0; deneme < 2000; deneme++) {
  const d = dengeliKonumlar(7);
  assert.ok(enUzunSeri(d) <= 2);
  assert.ok(d.includes(0) && d.includes(1));
}
// 3) Önekle sürdürme: birleşik dizi de kurallara uyuyor
for (let deneme = 0; deneme < 500; deneme++) {
  const a = dengeliKonumlar(5);
  const b = dengeliKonumlar(10, Math.random, a);
  assert.equal(b.length, 10);
  assert.ok(enUzunSeri([...a, ...b]) <= 2);
}
// 4) Tahmin edilemezlik: her çiftin ikincisi zorunlu değil (ilk ikili bazen aynı)
const ayniCift = Array.from({ length: 1000 }, () => dengeliKonumlar(2)).filter(([x, y]) => x === y).length;
assert.ok(ayniCift > 300 && ayniCift < 700, `ilk iki soru hep farklı: ${ayniCift}/1000`);
console.log("secenek-konum: tüm testler geçti");
