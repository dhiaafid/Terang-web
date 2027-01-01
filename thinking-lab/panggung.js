/* Mesin bersama permainan Thinking Lab. Satu adegan mengisi satu layar, dan maskot memandu.
   Adegan: bab, kata (ucapan maskot), tamu, mimik, soal, jawab, nama, isi (pilihan atau tombol),
   senang (maskot mengangkat tangan), gulir (halaman panjang), lewati (tujuan tombol Lewati). */
const Panggung = ({ kunci, babak, baru, adegan, gambar, klik, masukan, masuk }) => {
  const $ = id => document.getElementById(id);
  const tenang = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let S = baru(), jejak = [], pindah = -1e3;
  // Kata muncul satu per satu. Teks lengkapnya selalu ada, jadi pembaca layar tidak menunggu.
  const muncul = (t, m) => t.split(' ').map((w, i) => `<span class="k" style="--i:${m + i}">${w}</span>`).join(' ');
  const jumlah = t => t ? t.split(' ').length : 0;

  function lukis(diam) {
    const A = adegan(S.di, S), b = document.body, m1 = A.jawab ? 6 + jumlah(A.jawab) + 6 : 2, m2 = Math.min(m1 + jumlah(A.kata), m1 + 34);
    b.className = [`b${A.bab}`, A.gulir && 'gulir', A.tamu && 'tamu', A.jawab && 'bicara', A.senang && 'senang', A.lewati && 'adaLewati', A.kelas, diam && 'diam', S.di === 'sampul' && 'sampul'].filter(Boolean).join(' ');
    b.style.setProperty('--tunda', diam ? '0s' : `${(m1 - 6) * .025}s`);
    $('babak').innerHTML = A.bab ? `<span class="ke">Babak ${A.bab}<span> dari ${babak.length}</span></span> <b>${babak[A.bab - 1]}</b>` : '';
    $('kembali').hidden = !jejak.length;
    $('lewati').hidden = !A.lewati; $('lewati').dataset.ke = A.lewati || '';
    document.querySelectorAll('#titik i').forEach((e, i) => { e.className = i < A.bab ? 'on' : ''; });
    if (gambar) gambar(A, S);
    $('panel').innerHTML =
      (A.soal ? `<p class="soal"><small>${A.oleh || ''}</small> ${A.soal}</p>` : '') +
      (A.jawab ? `<div class="balon" id="jawab" tabindex="-1"><small>${A.nama || ''}</small>${muncul(A.jawab, 6)}</div>` : '') +
      (A.judul ? `<h1>${A.judul}</h1>` : '') +
      `<div class="ucap">` + (A.tamu ? `<div class="maskot"><img src="${ASET}maskot.png" alt="" class="m1"><img src="${ASET}maskot-senang.png" alt="" class="m2"></div>` : '') + `<p class="kata" id="kata" tabindex="-1">${muncul(A.kata, m1)}</p></div>` +
      `<div class="isi" style="--i:${m2}">${A.isi || ''}</div>`;
    $('panel').scrollTop = $('panel').parentElement.scrollTop = 0;
    const M = $('besar'); M.classList.remove('gerak'); void M.offsetWidth; if (!diam && !A.tamu) M.classList.add('gerak');
  }
  function fokus() { window.scrollTo(0, 0); ($('jawab') || $('kata')).focus({ preventScroll: true }); }
  function ke(di, ubah, tanpaJejak) { // tanpaJejak: tombol kembali melompati layar yang ditinggalkan, misalnya yang berwaktu
    if (!tanpaJejak) jejak.push(JSON.stringify(S));
    Object.assign(S, ubah, { di });
    if (masuk) masuk(di, S, api);
    pindah = performance.now(); lukis(); fokus();
    const A = adegan(S.di, S); Suara.main('ketuk'); if (A.bunyi) Suara.main(A.bunyi, A.jawab && !tenang ? (6 + jumlah(A.jawab)) * 25 : 60);
  }
  // Menggambar ulang layar yang sama tanpa gerakan, lalu mengembalikan fokus
  const tetap = id => { const p = $('panel'), b = p.parentElement, g = [p.scrollTop, b.scrollTop]; lukis(true); [p.scrollTop, b.scrollTop] = g; const e = id && $(id); if (e) e.focus({ preventScroll: true }); };
  // Menyalakan lampu bangunan ini di halaman Thinking Lab. Hanya disimpan di perangkat pemain.
  function nyalakan() {
    try {
      const v = JSON.parse(localStorage.getItem('thinking-lab')), s = Array.isArray(v) ? v : [];
      if (!s.includes(kunci)) localStorage.setItem('thinking-lab', JSON.stringify([...s, kunci]));
    } catch { /* permainan tetap berjalan */ }
  }
  const api = { get S() { return S; }, $, ke, tetap, nyalakan, lukis, fokus,
    ulang(ubah) { jejak = []; S = { ...baru(), ...ubah }; pindah = performance.now(); lukis(); fokus(); } };

  const ikon = () => { const h = Suara.hidup, b = $('suara'); b.setAttribute('aria-pressed', h); b.setAttribute('aria-label', h ? 'Matikan suara' : 'Nyalakan suara');
    b.innerHTML = `<svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true" fill="none" stroke="#141A2B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7h4l5-5v16l-5-5H2z" fill="#141A2B"/>${h ? '<path d="M15 6.5q3 3.5 0 7M18 3.5q5 6.5 0 13"/>' : '<path d="M15 7l5 6M20 7l-5 6"/>'}</svg>`; };

  function mulai(d) {
    ikon();
    if (d && d.S) { S = { ...baru(), ...d.S }; jejak = Array.isArray(d.jejak) ? d.jejak : []; if (masuk) masuk(S.di, S, api); }
    lukis();
    document.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (e.isTrusted && performance.now() - pindah < 350) return; // ketukan ganda tidak melompati satu layar
      if (!b) { if (!e.target.closest('a,summary,textarea,input,label')) document.body.classList.add('diam'); return; }
      if (b.id === 'suara') { Suara.ganti(); return ikon(); }
      if (b.id === 'kembali') { if(!jejak.length) return; S = JSON.parse(jejak.pop()); if (masuk) masuk(S.di, S, api); lukis(true); return fokus(); }
      if (b.dataset.ke) return ke(b.dataset.ke);
      klik(b, b.dataset, api);
    });
    if (masukan) document.addEventListener('input', e => masukan(e.target, api));
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ S, jejak }));
  if (hot && hot.ready) hot.ready(mulai); else mulai(hot && hot.data);
  return api;
};
const tombol = (t, ke, garis) => `<button type="button" class="btn${garis ? ' line' : ''}" data-ke="${ke}">${t}</button>`;
const BI = 'Anda';
const kecil = t => t[0].toLowerCase() + t.slice(1);
const besar = t => t[0].toUpperCase() + t.slice(1);
const waTeks = t => `https://wa.me/6285157781125?text=${encodeURIComponent(t.replace(/\u2060/g, '').replace(/\u00a0/g, ' '))}`;
// Tombol salin dengan cadangan jika papan klip tidak bisa dipakai
async function salinTeks(t) { try { await navigator.clipboard.writeText(t); return 'ya'; } catch { return 'gagal'; } }
