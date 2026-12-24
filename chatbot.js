/* Tombol WA melayang dan Asisten Terang (chatbot menu, tanpa ketik bebas).
   Jawaban dibaca dari window.TERANG_BOT_DATA (chatbot-data.js). */
{
const WA_NO = "6285157781125";
const WA_URL = "https://wa.me/" + WA_NO + "?text=" + encodeURIComponent("Halo Terang");
const LABEL = {"daftar":"Isi form konsultasi karir","kerjasama":"Isi form kerja sama lembaga","privasi":"Baca kebijakan privasi"};
/* Cadangan apabila kolom tujuan di sheet kosong */
const CADANGAN = {KARIR:{5:"CERITA"},UMUM:{5:"U_PRIVASI"}};
/* Kode yang diteruskan ke manusia. Di web, pengunjung diarahkan ke WA. */
const KE_WA = ["TIM","CERITA","PSIKOTES_STUDI","KRISIS","TIDAK_PAHAM"];

/* Jawaban dibaca langsung dari Buku Jawaban lewat Apps Script. Salinan di chatbot-data.js dipakai apabila sheet tidak terjangkau. */
const SUMBER = "https://script.google.com/macros/s/AKfycbwju9gIehTGsoZ7HNNtXmu6ajaRT5z-PmlJzkauRrUP834dOC7RXZlQ3oKBai2zfjNe/exec?bot=menu";
let data = {};
const teruskan = new Set(KE_WA);
for (const r of (window.TERANG_BOT_DATA || [])) data[r[0]] = {teks: r[1] || "", ke: r.slice(2)};

const siap = (async () => {
  try {
    const ctl = new AbortController();
    const batas = setTimeout(() => ctl.abort(), 6000);
    const res = await fetch(SUMBER, {signal: ctl.signal});
    clearTimeout(batas);
    const j = await res.json();
    if (!j || !j.ok || !j.menu || !j.menu.MENU) return;
    const baru = {};
    teruskan.clear();
    for (const [k, m] of Object.entries(j.menu)) {
      baru[k] = {teks: String(m.isi || ""), ke: (m.pilihan || []).map(String)};
      if (m.teruskan) teruskan.add(k);
    }
    data = baru;
  } catch (e) {}
})();

const krisisTeks = () => (data.KRISIS?.teks || "").split("\n\n")[0];
const TEKS_WEB = {
  TIM: "Silakan lanjut chat dengan tim Terang lewat WhatsApp. Kami akan membalas langsung.",
  PSIKOTES_STUDI: "Terang melayani psikotes untuk studi lanjut atau beasiswa. Untuk jadwal dan biayanya, silakan lanjut chat dengan tim Terang lewat WhatsApp.",
  CERITA: "Terima kasih sudah mau bercerita. Agar ditangani dengan tepat, silakan lanjut chat langsung dengan psikolog Terang lewat WhatsApp."
};

function urai(kode) {
  const d = data[kode]; if (!d) return null;
  const isi = [], pilihan = [];
  for (const b of d.teks.split("\n")) {
    const m = b.match(/^(\d+)\.\s+(.*)$/);
    if (m) {
      const n = +m[1];
      const ke = d.ke[n - 1] || CADANGAN[kode]?.[n];
      if (ke && data[ke]) pilihan.push({label: m[2], ke});
    } else if (!/^balas dengan angka/i.test(b.trim())) isi.push(b);
  }
  let teks = TEKS_WEB[kode] || isi.join("\n");
  if (kode === "CERITA" && krisisTeks()) teks += "\n\n" + krisisTeks();
  if (teruskan.has(kode) && !TEKS_WEB[kode]) teks = teks.replace(/[^.]*teruskan[^.]*\.\s*/gi, "").replace(/Mohon tunggu[^.]*\.\s*/gi, "").trim() + "\n\nSilakan lanjut chat dengan tim Terang lewat WhatsApp.";
  return {teks: teks.replace(/\n{3,}/g, "\n\n").trim(), pilihan};
}

const css = `
.tb-fab{position:fixed;right:20px;z-index:9998;width:60px;height:60px;border-radius:50%;border:0;padding:0;cursor:pointer;display:grid;place-items:center;box-shadow:0 10px 28px -8px rgba(14,26,53,.55);transition:transform .18s cubic-bezier(.2,.8,.2,1)}
.tb-fab:hover{transform:translateY(-2px) scale(1.04)}
.tb-fab:focus-visible,.tb-panel button:focus-visible,.tb-panel a:focus-visible{outline:3px solid #F5B82E;outline-offset:3px}
.tb-wa{bottom:20px;background:#25D366;color:#fff;text-decoration:none}
.tb-wa svg{width:32px;height:32px}
.tb-bot{bottom:92px;background:#FBF8F2;overflow:hidden;box-shadow:0 10px 28px -8px rgba(14,26,53,.55),inset 0 0 0 3px #F5B82E}
.tb-bot img{width:100%;height:100%;object-fit:cover;object-position:50% 38%;transform:scale(1.5)}
.tb-sapa{position:fixed;right:92px;bottom:102px;z-index:9998;background:#142B5C;color:#FBF8F2;font:600 14px/1.35 "Plus Jakarta Sans",system-ui,sans-serif;padding:10px 14px;border-radius:14px 14px 4px 14px;max-width:220px;box-shadow:0 10px 24px -10px rgba(14,26,53,.6);cursor:pointer;animation:tbmuncul .3s ease}
.tb-panel{position:fixed;right:20px;bottom:164px;z-index:9999;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 190px));display:flex;flex-direction:column;background:#FBF8F2;color:#141A2B;border-radius:22px;overflow:hidden;box-shadow:0 24px 60px -18px rgba(14,26,53,.55);font:15px/1.55 "Plus Jakarta Sans",system-ui,sans-serif;animation:tbmuncul .22s ease}
.tb-panel[hidden],.tb-sapa[hidden]{display:none}
.tb-head{display:flex;align-items:center;gap:12px;padding:14px 14px 14px 16px;background:#142B5C;color:#FBF8F2}
.tb-ava{width:42px;height:42px;border-radius:50%;overflow:hidden;flex:none;background:#FBF8F2;box-shadow:inset 0 0 0 2px #F5B82E}
.tb-ava img{width:100%;height:100%;object-fit:cover;object-position:50% 38%;transform:scale(1.5)}
.tb-head b{display:block;font-size:16px}
.tb-head small{display:block;color:rgba(251,248,242,.75);font-size:13px}
.tb-tutup{margin-left:auto;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#FBF8F2;font-size:26px;line-height:1;cursor:pointer}
.tb-tutup:hover{background:rgba(251,248,242,.12)}
.tb-isi{flex:1;overflow-y:auto;padding:16px 14px 8px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}
.tb-msg{max-width:88%;padding:10px 14px;border-radius:16px;white-space:pre-line;overflow-wrap:anywhere}
.tb-msg.bot{align-self:flex-start;background:#fff;border:1px solid #E9E3D7;border-bottom-left-radius:4px}
.tb-msg.saya{align-self:flex-end;background:#142B5C;color:#FBF8F2;border-bottom-right-radius:4px}
.tb-msg a{color:#C0560F;font-weight:700}
.tb-pil{display:flex;flex-direction:column;gap:8px;align-self:stretch;margin:2px 0 6px}
.tb-pil button,.tb-pil a{min-height:44px;padding:10px 14px;border-radius:14px;border:1.5px solid #142B5C;background:transparent;color:#142B5C;font:600 14.5px/1.35 "Plus Jakarta Sans",system-ui,sans-serif;text-align:left;cursor:pointer;text-decoration:none;display:flex;align-items:center;gap:8px}
.tb-pil button:hover{background:#DCE6F7}
.tb-pil .tb-hijau{background:#25D366;border-color:#25D366;color:#fff;justify-content:center}
.tb-pil .tb-hijau svg{width:20px;height:20px}
.tb-pil .tb-form{background:#F5B82E;border-color:#F5B82E;color:#141A2B;justify-content:center}
.tb-baris{display:flex;gap:8px}
.tb-baris button{flex:1;justify-content:center;border-color:#E9E3D7;color:#525A6E;font-weight:600}
.tb-ketik{align-self:flex-start;background:#fff;border:1px solid #E9E3D7;border-radius:16px;border-bottom-left-radius:4px;padding:12px 14px;display:flex;gap:4px}
.tb-ketik i{width:7px;height:7px;border-radius:50%;background:#E06A1B;animation:tbtitik 1s infinite}
.tb-ketik i:nth-child(2){animation-delay:.15s}.tb-ketik i:nth-child(3){animation-delay:.3s}
.tb-kaki{padding:10px 14px 12px;border-top:1px solid #E9E3D7;font-size:13px;color:#525A6E;text-align:center}
@keyframes tbmuncul{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes tbtitik{0%,100%{opacity:.3}50%{opacity:1}}
@media (max-width:520px){.tb-panel{right:12px;bottom:164px;height:calc(100vh - 190px)}.tb-fab{right:14px}.tb-sapa{right:86px}}
@media (prefers-reduced-motion:reduce){.tb-panel,.tb-sapa,.tb-fab,.tb-ketik i{animation:none;transition:none}.tb-isi{scroll-behavior:auto}}
`;

const IKON_WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
const MASKOT = "maskot-halo.jpg";

const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

const gaya = el("style"); gaya.textContent = css; document.head.appendChild(gaya);

const wa = el("a", "tb-fab tb-wa");
wa.href = WA_URL; wa.target = "_blank"; wa.rel = "noopener";
wa.setAttribute("aria-label", "Chat WhatsApp Terang Consulting");
wa.innerHTML = IKON_WA;

const bot = el("button", "tb-fab tb-bot");
bot.type = "button";
bot.setAttribute("aria-label", "Buka Asisten Terang");
bot.setAttribute("aria-expanded", "false");
bot.innerHTML = '<img src="' + MASKOT + '" alt="">';

const sapa = el("div", "tb-sapa", "Ada pertanyaan? Tanya Asisten Terang di sini.");
sapa.hidden = true;

const panel = el("section", "tb-panel");
panel.hidden = true;
panel.setAttribute("role", "dialog");
panel.setAttribute("aria-label", "Asisten Terang");
panel.innerHTML = '<div class="tb-head"><span class="tb-ava"><img src="' + MASKOT + '" alt=""></span><div><b>Asisten Terang</b><small>Jawaban otomatis dari tim Terang</small></div><button type="button" class="tb-tutup" aria-label="Tutup">×</button></div><div class="tb-isi" aria-live="polite"></div><div class="tb-kaki">Butuh bicara dengan orang? <a href="' + WA_URL + '" target="_blank" rel="noopener">Chat WA Terang</a></div>';
const isi = panel.querySelector(".tb-isi");

document.body.append(panel, sapa, bot, wa);

/* Teks jawaban: tautan lama diganti tautan web ini, URL jadi tombol */
function tulisPesan(teks) {
  const m = el("div", "tb-msg bot");
  const tombol = [];
  const bersih = teks.split("\n").map(b => {
    /* Alamat form di akhir baris (bentuk bersih atau .html) jadi tombol */
    const u = b.match(/(?:https?:\/\/(?:dhiaafid\.github\.io\/Terang-web\/|(?:www\.)?terang\.consulting\/)([a-z]+)(?:\.html)?|\b([a-z]+)\.html)\/?(?:[?#]\S*)?\s*$/i);
    const k = u && (u[1] || u[2]).toLowerCase();
    if (k && LABEL[k]) { tombol.push(k); return null; }
    return b.replace(/https?:\/\/dhiaafid\.github\.io\/Terang-web\//gi, "https://terang.consulting/");
  }).filter(b => b !== null).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  const pola = /(https?:\/\/[^\s]+|www\.[^\s]+|[\w.+-]+@[\w-]+\.[\w.]+)/g;
  let akhir = 0, t;
  while ((t = pola.exec(bersih))) {
    m.append(bersih.slice(akhir, t.index));
    const s = t[0].replace(/[.,]$/, "");
    const a = el("a", null, s);
    a.href = s.includes("@") && !/^https?:/i.test(s) ? "mailto:" + s : (/^https?:/i.test(s) ? s : "https://" + s);
    if (!a.href.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
    m.append(a);
    akhir = t.index + s.length;
  }
  m.append(bersih.slice(akhir));
  isi.append(m);
  return [...new Set(tombol)];
}

function gulir() { isi.scrollTop = isi.scrollHeight; }

let riwayat = [];

function tampil(kode) {
  const r = urai(kode); if (!r) return;
  const ketik = el("div", "tb-ketik"); ketik.innerHTML = "<i></i><i></i><i></i>";
  isi.append(ketik); gulir();
  const jeda = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;
  setTimeout(() => {
    ketik.remove();
    const forms = tulisPesan(r.teks);
    const pil = el("div", "tb-pil");
    for (const f of forms) { const a = el("a", "tb-form", LABEL[f]); a.href = "/" + f; pil.append(a); }
    if (teruskan.has(kode)) { const a = el("a", "tb-hijau"); a.href = WA_URL; a.target = "_blank"; a.rel = "noopener"; a.innerHTML = IKON_WA; a.append("Lanjut ke WhatsApp"); pil.append(a); }
    for (const p of r.pilihan) {
      const b = el("button", null, p.label); b.type = "button";
      b.onclick = () => pilih(p, kode);
      pil.append(b);
    }
    if (kode !== "MENU") {
      const baris = el("div", "tb-baris");
      if (riwayat.length > 1) { const k = el("button", null, "Kembali"); k.type = "button"; k.onclick = kembali; baris.append(k); }
      const u = el("button", null, "Menu utama"); u.type = "button"; u.onclick = () => { matikan(); riwayat = ["MENU"]; isi.append(el("div", "tb-msg saya", "Menu utama")); tampil("MENU"); };
      baris.append(u); pil.append(baris);
    }
    isi.append(pil); gulir();
    pil.querySelector("button,a")?.focus({preventScroll: true});
  }, jeda);
}

function matikan() { isi.querySelectorAll(".tb-pil button").forEach(b => { b.disabled = true; b.style.opacity = .45; b.style.cursor = "default"; }); }

function pilih(p) {
  matikan();
  isi.append(el("div", "tb-msg saya", p.label));
  riwayat.push(p.ke);
  tampil(p.ke);
}

function kembali() {
  matikan();
  riwayat.pop();
  const ke = riwayat[riwayat.length - 1] || "MENU";
  isi.append(el("div", "tb-msg saya", "Kembali"));
  tampil(ke);
}

function tampilSetelahSiap() {
  const ketik = el("div", "tb-ketik"); ketik.innerHTML = "<i></i><i></i><i></i>"; isi.append(ketik);
  Promise.race([siap, new Promise(r => setTimeout(r, 2500))]).then(() => { ketik.remove(); tampil("MENU"); });
}

function buka() {
  panel.hidden = false; sapa.hidden = true;
  bot.setAttribute("aria-expanded", "true");
  if (!isi.childElementCount) { riwayat = ["MENU"]; tampilSetelahSiap(); }
  else panel.querySelector(".tb-tutup").focus();
}
function tutup() { panel.hidden = true; bot.setAttribute("aria-expanded", "false"); bot.focus(); }

bot.onclick = () => panel.hidden ? buka() : tutup();
panel.querySelector(".tb-tutup").onclick = tutup;
sapa.onclick = buka;
document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) tutup(); });

let sudah = false;
try { sudah = sessionStorage.getItem("tbSapa") === "1"; } catch (e) {}
if (!sudah) setTimeout(() => {
  if (panel.hidden) { sapa.hidden = false; try { sessionStorage.setItem("tbSapa", "1"); } catch (e) {} setTimeout(() => sapa.hidden = true, 9000); }
}, 3000);
}
