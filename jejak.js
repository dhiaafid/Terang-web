/* Jejak Terang: menghitung halaman dan tombol, lalu mengirimnya sekali saat halaman ditinggalkan.
   Tanpa cookie, nama, atau isi tulisan. Halaman berkode pribadi tidak memuat berkas ini.
   Kode kunjungan acak hilang saat tab ditutup. Catatan asal (jejakAsal) tidak memuat kode apa pun. */
(() => {
  const ALAMAT = window.JEJAK_UJI || 'https://script.google.com/macros/s/AKfycbyveMWwjSwP2SuiOYgXsZM0hfMWjRPEIJi3VChPSSD1C4XhCZHMygg7YU7LZNGrwtkk/exec'; // aplikasi web Jejak Terang
  const jalur = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  if (!ALAMAT || !/^\/(organisasi|personal|daftar|kerjasama|konseling|privasi|link|thinking-lab\/[a-z-]*)?$/.test(jalur)) return;
  try { if (localStorage.getItem('tanpaJejak') === '1') return; } catch {}
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl || (navigator.webdriver && !window.JEJAK_UJI)) return;
  const kirim = o => { const t = JSON.stringify(o); try { if (navigator.sendBeacon?.(ALAMAT, new Blob([t], { type: 'text/plain' }))) return; } catch {} fetch(ALAMAT, { method: 'POST', mode: 'no-cors', keepalive: true, body: t }).catch(() => {}); };
  if (jalur === '/konseling') { addEventListener('load', () => setTimeout(() => kirim({ h: jalur }), 3000)); return; }

  const FITUR = ['keputusan', 'thinking_lab', 'layanan', 'ruang', 'chatbot', 'sosmed'], q = new URLSearchParams(location.search).get('dari') || '', dari = /^[a-z0-9-]{1,40}$/.test(q) ? q : '';
  let rujuk = ''; try { rujuk = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch {} if (rujuk === location.hostname.replace(/^www\./, '')) rujuk = '';
  const ambil = (g, k) => { try { return JSON.parse(g.getItem(k)); } catch { return null; } }, taruh = (g, k, o) => { try { g.setItem(k, JSON.stringify(o)); } catch {} };
  let v; try { v = ambil(sessionStorage, 'jejakKunjungan'); } catch {}
  if (!v || Date.now() - v.t > 18e5) v = { id: Array.from(crypto.getRandomValues(new Uint8Array(12)), x => (x % 36).toString(36)).join('') };
  const segar = () => { v.t = Date.now(); try { taruh(sessionStorage, 'jejakKunjungan', v); } catch {} }; segar();
  const baca = () => { let c; try { c = ambil(localStorage, 'jejakAsal'); } catch {} return c && Date.now() - c.sejak < 90 * 864e5 ? c : null; };
  if (!baca()) try { taruh(localStorage, 'jejakAsal', { asal: dari || rujuk || 'langsung', pernah: [], sejak: Date.now() }); } catch {}
  const pernah = f => { const c = baca(); if (c && FITUR.includes(f) && !c.pernah.includes(f)) { c.pernah.push(f); taruh(localStorage, 'jejakAsal', c); } };
  if (jalur.startsWith('/thinking-lab/')) pernah('thinking_lab');

  let ev = [], buka = 1, bekal = null, lihat = Date.now(), total = 0;
  const mulai = Date.now(), catat = (n, isi = '') => { segar(); if (ev.length < 60) ev.push([Math.round((Date.now() - mulai) / 1000), n, isi.trim().slice(0, 60)]); };
  const bawa = () => { const c = baca(); if (c) bekal = { asal: c.asal, pernah: c.pernah }; };
  const lepas = () => {
    if (lihat) { total += Date.now() - lihat; lihat = 0; }
    if (!buka && !ev.length) return;
    kirim({ v: v.id, h: jalur, b: buka, dari, rujuk, alat: matchMedia('(max-width:860px)').matches ? 'hp' : 'laptop', detik: Math.round(total / 1000), ev, ...(bekal ? { bekal } : {}) });
    ev = []; buka = 0; bekal = null; total = 0;
  };
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' ? lepas() : lihat = Date.now());
  addEventListener('pagehide', lepas);

  const teks = e => (e?.textContent || '').trim();
  document.addEventListener('click', e => {
    const t = e.target.closest('a,button'); if (!t) return;
    const ke = t.getAttribute('href') || '', tabung = teks(document.getElementById('lb-no'));
    if (t.id === 'kirim' && t.tagName === 'A') bawa(), catat('kirim_cerita');
    else if (ke.startsWith('https://wa.me/')) bawa(), catat('klik_wa');
    else if (t.matches('.kep')) pernah('keputusan'), catat('pilih_keputusan', teks(t.querySelector('h3 span')));
    else if (t.matches('.tb')) pernah('thinking_lab'), catat('lab_ambil', teks(t.querySelector('span')));
    else if (t.closest('.dua')) catat('lab_tebak', tabung);
    else if (t.id === 'lb-a') catat('lab_mulai', tabung);
    else if (t.id === 'cobart' || ke.startsWith('/progres?k=contoh')) pernah('ruang'), catat('coba_ruang');
    else if (t.matches('.tb-bot')) pernah('chatbot'), catat('buka_chatbot');
    else { const s = ke.match(/^https:\/\/www\.(instagram|tiktok|youtube|threads)\.com/); if (s) pernah('sosmed'), catat('klik_sosmed', s[1]); }
  }, true);
  const siap = () => {
    document.querySelectorAll('#layanan details,.pr-options details').forEach(d => d.addEventListener('toggle', () => {
      const n = teks(d.querySelector('summary')); if (!d.open || d.dataset.dicatat || (d.name && !d.dataset.siap) || /^Konseling/.test(n)) return; d.dataset.dicatat = 1; pernah('layanan'); catat('buka_layanan', n);
    }));
    setTimeout(() => document.querySelectorAll('.pr-options details').forEach(d => d.dataset.siap = 1), 500);
    const form = /^\/(daftar|kerjasama)$/.test(jalur) && document.querySelector('form'), done = document.getElementById('done');
    if (form) form.addEventListener('input', () => catat('form_mulai'), { once: true });
    if (form && done) { const m = new MutationObserver(() => { if (!done.checkVisibility()) return; m.disconnect(); bawa(); catat('form_kirim'); try { localStorage.removeItem('jejakAsal'); } catch {} setTimeout(lepas, 6000); }); m.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['style', 'hidden', 'class'] }); }
    if (/^\/thinking-lab\/./.test(jalur)) { const m = new MutationObserver(() => { if (document.getElementById('ulang')) { m.disconnect(); catat('lab_selesai'); } }); m.observe(document.body, { childList: true, subtree: true }); }
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', siap) : siap();
})();
