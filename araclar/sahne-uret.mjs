// Dinleme sahnelerini üretir: headless Chrome'da araclar/sahne-uret.html'i açar,
// her sahneyi gerçek zamanlı kaydeder ve medya/sahneler/<id>.webm olarak yazar.
// Kullanım (yerel sunucu açıkken):  node araclar/sahne-uret.mjs [http://localhost:8765] [b1,b2,...]
// Bellek dostu: tek tarayıcı, sahneler sırayla.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const kok = join(dirname(fileURLToPath(import.meta.url)), "..");
const taban = process.argv[2] || "http://localhost:8765";
const secili = process.argv[3] ? process.argv[3].split(",") : null;
const cikti = join(kok, "medya", "sahneler");
mkdirSync(cikti, { recursive: true });

const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const profil = join(tmpdir(), `sahne-uret-${process.pid}`);
const port = 9336;
const ch = spawn(CHROME, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${port}`,
  `--user-data-dir=${profil}`, "about:blank"], { stdio: "ignore" });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

let ws;
for (let i = 0; i < 60 && !ws; i++) {
  try {
    const p = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page");
    if (p) ws = new WebSocket(p.webSocketDebuggerUrl);
  } catch {}
  if (!ws) await bekle(250);
}
if (ws.readyState !== 1) await new Promise((r) => ws.addEventListener("open", r));
let no = 0; const bekleyen = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && bekleyen.has(m.id)) { bekleyen.get(m.id)(m); bekleyen.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") console.error("HATA", m.params.exceptionDetails.exception?.description);
});
const komut = (method, params = {}) => new Promise((r) => { const i = ++no; bekleyen.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const calistir = async (ifade) => (await komut("Runtime.evaluate", { expression: ifade, returnByValue: true, awaitPromise: true })).result?.result?.value;

await komut("Runtime.enable");
await komut("Page.enable");
await komut("Page.navigate", { url: `${taban}/araclar/sahne-uret.html` });
await bekle(2500);

const kimlikler = secili || await calistir("KENDI_SAHNELER.map((s) => s.id)");
const ozet = [];
for (const id of kimlikler) {
  const r = await calistir(`uretBase64(${JSON.stringify(id)})`);
  if (!r) { console.error(`${id}: üretilemedi`); continue; }
  writeFileSync(join(cikti, `${id}.webm`), Buffer.from(r.b64, "base64"));
  ozet.push({ id, sure: r.sure, kb: Math.round(r.boyut / 1024) });
  console.log(`${id}: ${r.sure} sn, ${Math.round(r.boyut / 1024)} KB`);
}
writeFileSync(join(cikti, "ozet.json"), JSON.stringify(ozet, null, 1) + "\n");
ws.close(); ch.kill(); await bekle(1000);
try { rmSync(profil, { recursive: true, force: true }); } catch {}
process.exit(0);
