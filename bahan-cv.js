/* Bahan CV untuk Kantor Terang dan halaman tim: hasil bot aturan (tanpa AI) dan jawaban peserta, dirapikan psikolog saat sesi.
   Halaman pemakai menyediakan $, esc, pesan, KR, dan panggilBahan(arg). */
(function () {
  const gaya = document.createElement('style');
  gaya.textContent = `#tampilCv{position:fixed;inset:0;z-index:9999;background:#FBF8F2;display:flex;flex-direction:column;font-family:inherit}
#tampilCv .isi{flex:1;overflow:auto;padding:6vh 8vw;display:flex;flex-direction:column;justify-content:center}
#tampilCv h1{color:#142B5C;font-size:clamp(26px,4vw,44px);line-height:1.15;margin:0 0 3vh}
#tampilCv .li{font-size:clamp(18px,2.4vw,28px);margin:1.2vh 0;color:#141A2B}
#tampilCv .li:before{content:"";display:inline-block;width:.55em;height:.55em;border-radius:50%;background:#E06A1B;margin-right:.6em;vertical-align:middle}
#tampilCv .seb{font-size:clamp(17px,2.2vw,26px);color:#525A6E;background:#fff;border-left:6px solid #E3DCCD;border-radius:14px;padding:2vh 2vw}
#tampilCv .ses{font-size:clamp(19px,2.6vw,30px);color:#141A2B;background:#FCEBDD;border-left:6px solid #E06A1B;border-radius:14px;padding:2vh 2vw;font-weight:700}
#tampilCv .lbl{font-size:14px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#142B5C;margin:2vh 0 1vh}
#tampilCv .angka{font-size:clamp(40px,7vw,88px);font-weight:800;color:#E06A1B;line-height:1}
#tampilCv .oranye{color:#E06A1B}
#tampilCv .kaki{display:flex;justify-content:space-between;align-items:center;padding:14px 24px;border-top:1px solid #E3DCCD;font-size:14px;color:#525A6E}
.bh{border-top:1px solid var(--hair);padding:10px 0}
.bh textarea{width:100%;min-height:58px;font:inherit;font-size:14px;border:1.5px solid var(--hair);border-radius:10px;padding:8px 10px;margin-top:6px}
`;
  document.head.appendChild(gaya);
})();
async function bukaBahan(i, b) {
  try { b.disabled = true; b.textContent = 'Membaca CV...'; BH[i] = await panggilBahan({kode: KR.daftar[i].kode, aksi: 'bahanCv'}); gambarBahan(i); }
  catch (e) { const m = document.querySelector('#krm' + i) || document.querySelector('#kMsg'); if (m) pesan('#' + m.id, e.message, false); }
  finally { b.disabled = false; b.textContent = 'Bahan CV'; }
}
const BH = {};
function gambarBahan(i) {
  const r = BH[i], el = $('#krIsi' + i);
  if (!r.terbaca) { el.innerHTML = `<div class="box"><b>Bahan CV</b><div class="help">Teks CV ini belum terbaca bot, biasanya karena CV dua kolom atau berbentuk gambar. Bahas CV-nya langsung saat sesi.</div><button class="kecil" data-bhulang="${i}">Periksa ulang</button></div>`; pasangBahan(i); return; }
  const ps = r.psikolog || {}, isiInput = (nama, arr, ph) => [0, 1, 2].map(k => `<input type="text" data-${nama}="${k}" value="${esc((arr || [])[k] || '')}" maxlength="300" placeholder="${ph} ${k + 1}" style="margin-top:6px">`).join('');
  let h = `<div class="box"><div class="r"><b>Bahan CV</b><span class="help">Latihan dibuka peserta: ${r.dibuka ? esc(r.dibuka) : 'belum'}${r.terkirim ? ' · terkirim ' + esc(r.terkirim) : ''}</span></div>
    <div class="help">Hasil bot aturan, tanpa AI. Kalimat dari jawaban peserta masih kaku; rapikan bersama peserta saat sesi, lalu setujui yang akan tampil di halamannya.</div>
    <label>CV dalam 7 detik pertama (ditulis psikolog)</label>${isiInput('kesan', ps.kesan, 'Kesan')}
    <label>Yang sudah kuat (ditulis psikolog)</label>${isiInput('kuat', ps.kuat, 'Hal kuat')}
    <h4 style="margin:14px 0 4px">Temuan dan jawaban peserta</h4>`;
  h += (r.temuan || []).map(t => `<div class="bh"><div class="help"><b>${esc(t.kriteria)}</b> · ${esc({baru: 'belum dijawab', selesai: 'dijawab', dilewati: 'dilewati peserta', 'tidak perlu': t.jenis === 'celah' ? 'peserta: tidak perlu dibahas' : 'peserta: sudah pas'}[t.status] || t.status)}</div>
      <div>${esc(t.asli)}</div>${t.tanya.filter(q => (t.jawab || {})[q.k]).map(q => `<div class="help"><i>${esc(q.t)}</i> ${esc(t.jawab[q.k])}</div>`).join('')}
      ${t.jenis === 'celah' ? '' : `${t.kalimat ? `<div class="help">Kalimat peserta: <b>${esc(t.kalimat)}</b></div>` : ''}<textarea data-tk="${esc(t.id)}" maxlength="400" placeholder="Kalimat yang disepakati saat sesi">${esc(t.kalimatPsikolog || t.kalimat || '')}</textarea>
      <label class="help" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-ts="${esc(t.id)}" ${t.setuju ? 'checked' : ''} style="width:auto"> Setujui untuk halaman peserta</label>`}</div>`).join('') || '<div class="help">Bot tidak menemukan kalimat untuk ditanyakan.</div>';
  if ((r.catatan || []).length) h += `<h4 style="margin:14px 0 4px">Catatan bot</h4>` + r.catatan.map((c, k) => `<div class="bh"><div class="help"><b>${esc(c.kriteria)}</b></div><input type="text" data-ct="${k}" value="${esc(c.teksPsikolog || c.teks)}" maxlength="300">
      <label class="help" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-cs="${k}" ${c.setuju ? 'checked' : ''} style="width:auto"> Masukkan ke daftar perbaikan peserta</label></div>`).join('');
  if (r.lowongan) h += `<h4 style="margin:14px 0 4px">Lowongan: ${r.lowongan.terlihat} dari ${r.lowongan.total} syarat terlihat</h4>` + r.lowongan.syarat.map(sy => `<div class="bh"><div>${sy.terlihat === true ? '&#10003;' : sy.terlihat === null ? '&middot;' : '&#9675;'} ${esc(sy.teks)} <span class="help">${esc(sy.jenis)}${sy.terlihat === null ? ', dibahas saat sesi' : ''}${sy.jawab === 'belum' ? ', peserta: belum pernah' : ''}</span></div>
      ${sy.jawab === 'pernah' ? `<div class="help">Peserta: ${esc(sy.isi)}</div><textarea data-sk="${esc(sy.id)}" maxlength="400">${esc(sy.kalimatPsikolog || sy.kalimat || '')}</textarea><label class="help" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-ss="${esc(sy.id)}" ${sy.setuju ? 'checked' : ''} style="width:auto"> Setujui untuk halaman peserta</label>` : ''}</div>`).join('');
  h += `<div class="msg" id="bhm${i}"></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-bhsimpan="${i}">Simpan bahan</button><button class="btn dua" data-bhtampil="${i}">Mode tampil</button><button class="btn dua" data-bhkirim="${i}">Kirim ke halaman peserta</button><button class="kecil" data-bhulang="${i}">Periksa ulang CV</button></div></div>`;
  el.innerHTML = h; pasangBahan(i);
}
function kumpulBahan(i) {
  const el = $('#krIsi' + i), q = s => [...el.querySelectorAll(s)];
  return {kesan: q('[data-kesan]').map(x => x.value), kuat: q('[data-kuat]').map(x => x.value),
    temuan: q('[data-tk]').map(x => ({id: x.dataset.tk, kalimatPsikolog: x.value, setuju: el.querySelector(`[data-ts="${x.dataset.tk}"]`).checked})),
    catatan: q('[data-ct]').map(x => ({i: Number(x.dataset.ct), teksPsikolog: x.value, setuju: el.querySelector(`[data-cs="${x.dataset.ct}"]`).checked})),
    syarat: q('[data-sk]').map(x => ({id: x.dataset.sk, kalimatPsikolog: x.value, setuju: el.querySelector(`[data-ss="${x.dataset.sk}"]`).checked}))};
}
function pasangBahan(i) {
  const el = $('#krIsi' + i), kode = KR.daftar[i].kode;
  const jalan = async (b, arg, ok) => { try { b.disabled = true; BH[i] = await panggilBahan(Object.assign({kode}, arg)); gambarBahan(i); pesan('#bhm' + i, ok, true); } catch (e) { pesan('#bhm' + i, e.message, false); b.disabled = false; } };
  el.querySelectorAll('[data-bhsimpan]').forEach(b => b.onclick = () => jalan(b, Object.assign({aksi: 'simpanBahanCv'}, kumpulBahan(i)), 'Bahan CV tersimpan.'));
  el.querySelectorAll('[data-bhkirim]').forEach(b => b.onclick = () => { if (!b.dataset.yakin) { b.dataset.yakin = 1; b.textContent = 'Tekan lagi untuk mengirim'; return; } jalan(b, Object.assign({aksi: 'kirimCv'}, kumpulBahan(i)), 'Terkirim ke halaman peserta.'); });
  el.querySelectorAll('[data-bhulang]').forEach(b => b.onclick = () => jalan(b, {aksi: 'ulangCv'}, 'CV diperiksa ulang.'));
  el.querySelectorAll('[data-bhtampil]').forEach(b => b.onclick = () => bukaTampil(i));
}
function bukaTampil(i) {
  const r = BH[i], k = kumpulBahan(i), isi = a => a.filter(x => String(x).trim()), slide = [];
  const kalimatDari = t => { const u = k.temuan.find(z => z.id === t.id); return (u && u.kalimatPsikolog.trim()) || t.kalimat || ''; };
  slide.push(`<div class="lbl">Konsultasi karir</div><h1>CV ${esc(r.namaDepan)}</h1><div class="li">Yang terlihat dalam 7 detik pertama</div><div class="li">Yang sudah kuat dan yang bisa diperbaiki</div><div class="li">Kalimat sebelum dan sesudah</div>`);
  if (isi(k.kesan).length) slide.push(`<h1>CV kamu dalam 7 detik pertama</h1>` + isi(k.kesan).map(x => `<div class="li">${esc(x)}</div>`).join(''));
  if (isi(k.kuat).length) slide.push(`<h1>Yang sudah kuat</h1>` + isi(k.kuat).map(x => `<div class="li">${esc(x)}</div>`).join(''));
  const perbaiki = (r.temuan || []).filter(t => t.jenis !== 'celah' && t.status !== 'tidak perlu').map(t => t.alasan).concat((r.catatan || []).map(c => c.teksPsikolog || c.teks)).slice(0, 5);
  if (perbaiki.length) slide.push(`<h1>Yang bisa diperbaiki</h1>` + perbaiki.map(x => `<div class="li">${esc(x)}</div>`).join(''));
  const pasang = (r.temuan || []).filter(t => t.jenis !== 'celah' && t.status !== 'tidak perlu');
  pasang.forEach((t, n) => { const kal = kalimatDari(t);
    slide.push(`<div class="lbl">Sebelum dan sesudah (${n + 1} dari ${pasang.length})</div><div class="lbl" style="color:#525A6E">Sebelum</div><div class="seb">${esc(t.asli)}</div><div class="lbl" style="color:#E06A1B">Sesudah</div><div class="ses">${kal ? esc(kal) : '<span class="oranye">Kita susun bersama sekarang</span>'}</div>`); });
  if (r.lowongan) slide.push(`<h1>Lowongan yang kamu tuju</h1><div class="angka">${r.lowongan.terlihat} dari ${r.lowongan.total}</div><div class="li" style="list-style:none">syarat sudah terlihat di CV-mu</div>` +
    r.lowongan.syarat.filter(s => s.terlihat === false).map(s => `<div class="li">Belum terlihat: ${esc(s.teks)}</div>`).join(''));
  const langkah = k.temuan.filter(z => z.setuju && z.kalimatPsikolog.trim()).map(z => z.kalimatPsikolog).concat(k.catatan.filter(z => z.setuju).map(z => z.teksPsikolog));
  if (langkah.length) slide.push(`<h1>Langkah kecilmu</h1>` + langkah.map(x => `<div class="li">${esc(x)}</div>`).join(''));
  let n = 0;
  const box = document.createElement('div'); box.id = 'tampilCv';
  box.innerHTML = `<div class="isi"></div><div class="kaki"><button class="kecil" data-tp="-1">Sebelumnya</button><span id="tpNo"></span><span style="display:flex;gap:8px"><button class="kecil" data-tp="1">Berikutnya</button><button class="kecil" data-tp="0">Tutup</button></span></div>`;
  document.body.appendChild(box);
  const gambar = () => { box.querySelector('.isi').innerHTML = slide[n]; box.querySelector('#tpNo').textContent = (n + 1) + ' / ' + slide.length; };
  const tutup = () => { document.removeEventListener('keydown', tombol); box.remove(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  const geser = d => { if (!d) return tutup(); n = Math.max(0, Math.min(slide.length - 1, n + d)); gambar(); };
  const tombol = e => { if (e.key === 'ArrowRight' || e.key === ' ') geser(1); else if (e.key === 'ArrowLeft') geser(-1); else if (e.key === 'Escape') tutup(); };
  box.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => geser(Number(b.dataset.tp)));
  document.addEventListener('keydown', tombol); gambar();
  if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
}

