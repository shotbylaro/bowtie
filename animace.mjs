// Z animace v index.html (script id="animace") udělá GIF a mp4 k poslání do zpráv.
//   node animace.mjs výstupní-složka [náhled]     náhled = jen jeden list snímků ke kontrole
import fs from "node:fs";
import { spawn, execFileSync } from "node:child_process";

const [slozka, nahled] = process.argv.slice(2), FPS = nahled ? 1 : 30;
const kod = fs.readFileSync(new URL("index.html", import.meta.url), "utf8").match(/<script id="animace">(.*?)<\/script>/s)[1];
const EN = { "Sdílet": "Share", "Přidat na plochu": "Add to Home Screen", "Přidat": "Add", "Otevřít jako webovou aplikaci": "Open as Web App" };
const TEXTY = {
  cz: { novy: ["Když máš novější iPhone", "Podrž prst na adrese dole", "Vyber Sdílet", "Posuň dolů a dej Přidat na plochu", "Klepni na Přidat a máš hotovo"],
    stary: ["Když dole vidíš čtvereček se šipkou", "Klepni dole na Sdílet", "Posuň dolů a dej Přidat na plochu", "Klepni na Přidat a máš hotovo"], nadpis: "Bowtie na plochu" },
  en: { novy: ["If you have a newer iPhone", "Press and hold the address", "Choose Share", "Scroll to Add to Home Screen", "Tap Add and you’re done"],
    stary: ["If you see a square with an arrow", "Tap Share at the bottom", "Scroll to Add to Home Screen", "Tap Add and you’re done"], nadpis: "Bowtie on your Home Screen" },
};
const stranka = (j, v) => `<!DOCTYPE html><meta charset="utf-8"><style>
body{margin:0;width:1080px;height:1920px;background:#f8dbe5;color:#4a1535;font-family:-apple-system,system-ui,sans-serif;text-align:center;position:relative;overflow:hidden}
h1{position:absolute;top:196px;width:100%;margin:0;font-size:66px;letter-spacing:-.03em}#kdo{position:absolute;top:282px;width:100%;font-size:38px;font-weight:600}
svg{position:absolute;left:110px;top:372px;width:836px;height:1031px;border:12px solid #4a1535;border-top:0;border-radius:0 0 110px 110px;background:#fbedf2}
#krok{position:absolute;top:1452px;left:50px;right:50px;font-size:52px;font-weight:700;letter-spacing:-.02em}</style>
<h1>${TEXTY[j].nadpis}</h1><div id="kdo">${TEXTY[j][v][0]}</div><svg id="s" viewBox="0 250 300 370"></svg><div id="krok"></div>
<script>${kod}
const EN=${JSON.stringify(EN)},T=${JSON.stringify(TEXTY[j][v].slice(1))},a=animaceNavodu(document.getElementById("s"),${v === "novy"},x=>${j === "en" ? "EN[x]" : "x"});
function snimek(t){const i=a.snimek(t);document.getElementById("krok").textContent=(i+1)+". "+T[i]}snimek(0);</script>`;

fs.mkdirSync(slozka, { recursive: true });
const docasne = fs.mkdtempSync(`${process.env.TMPDIR || "/tmp"}/bowtie-`);
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", `--user-data-dir=${docasne}/profil`, "--no-first-run", "--remote-debugging-port=0", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
try {
  const adresa = await new Promise(ok => { let s = ""; chrome.stderr.on("data", d => { const m = (s += d).match(/ws:\/\/\S+/); if (m) ok(m[0]); }); });
  const ws = new WebSocket(adresa), ceka = new Map(); let cislo = 0;
  await new Promise(ok => ws.onopen = ok);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [ok, ne] = ceka.get(m.id); ceka.delete(m.id); m.error ? ne(new Error(m.error.message)) : ok(m.result); } };
  const posli = (method, params = {}, sessionId) => new Promise((ok, ne) => { ceka.set(++cislo, [ok, ne]); ws.send(JSON.stringify({ id: cislo, method, params, sessionId })); });
  await Promise.all(["cz", "en"].flatMap(j => ["stary", "novy"].map(async v => {
    const jmeno = `bowtie-na-plochu-${v === "novy" ? "novejsi" : "starsi"}-iphone-${j}`, d = `${docasne}/${jmeno}`; fs.mkdirSync(d);
    fs.writeFileSync(`${d}.html`, stranka(j, v));
    const { targetId } = await posli("Target.createTarget", { url: "about:blank" }), { sessionId: s } = await posli("Target.attachToTarget", { targetId, flatten: true });
    await posli("Emulation.setDeviceMetricsOverride", { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false }, s);
    await posli("Page.navigate", { url: `file://${d}.html` }, s);
    const js = async x => (await posli("Runtime.evaluate", { expression: x, returnByValue: true }, s)).result.value;
    while (await js("document.readyState === 'complete' && typeof snimek === 'function'") !== true) await new Promise(r => setTimeout(r, 50));
    const delka = await js("a.delka"), n = Math.round(delka * FPS);
    for (let i = 0; i < n; i++) {
      await js(`snimek(${(i + (nahled ? .6 : 0)) / FPS})`);
      fs.writeFileSync(`${d}/${String(i).padStart(4, "0")}.jpg`, Buffer.from((await posli("Page.captureScreenshot", { format: "jpeg", quality: 95 }, s)).data, "base64"));
    }
    const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(FPS), "-i", `${d}/%04d.jpg`, ...a]);
    if (nahled) ff("-vf", `scale=270:-1,tile=${n}x1`, "-frames:v", "1", `${slozka}/${jmeno}.png`);
    else {
      ff("-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", `${slozka}/${jmeno}.mp4`);
      ff("-vf", "fps=15,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=none", `${slozka}/${jmeno}.gif`);
    }
    console.log(jmeno, n);
  })));
  ws.close();
} finally { chrome.kill(); }
