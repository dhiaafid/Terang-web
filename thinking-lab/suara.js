/* Efek suara dibuat langsung oleh browser, jadi tidak ada berkas yang perlu diunduh.
   Musik: isi MUSIK dengan alamat berkasnya, lalu musik berputar pelan selama bermain. */
const Suara = (() => {
  const MUSIK = '';
  let ac, induk, lagu, hidup = true;
  try { hidup = localStorage.getItem('thinking-lab-suara') !== 'mati'; } catch { /* tetap menyala */ }
  function siap() {
    if (ac) return ac.state === 'suspended' && ac.resume(), true;
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    ac = new A(); induk = ac.createGain(); induk.gain.value = .5; induk.connect(ac.destination); return true;
  }
  const nada = (f, t, lama, keras, jenis = 'sine', ke) => {
    const o = ac.createOscillator(), g = ac.createGain(), w = ac.currentTime + t;
    o.type = jenis; o.frequency.setValueAtTime(f, w); if (ke) o.frequency.exponentialRampToValueAtTime(ke, w + lama);
    g.gain.setValueAtTime(.0001, w); g.gain.exponentialRampToValueAtTime(keras, w + .006); g.gain.exponentialRampToValueAtTime(.0001, w + lama);
    o.connect(g).connect(induk); o.start(w); o.stop(w + lama + .02);
  };
  const desis = (t, lama, keras, f, q = 1, jenis = 'bandpass') => {
    const n = Math.ceil(ac.sampleRate * lama), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), w = ac.currentTime + t;
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; l.type = jenis; l.frequency.value = f; l.Q.value = q; g.gain.value = keras; s.connect(l).connect(g).connect(induk); s.start(w);
  };
  // Bunyi petikan kalimba: nada dasar yang hangat dan satu denting pendek di atasnya
  const petik = (f, t, keras = .28, lama = .9) => { nada(f, t, lama, keras); nada(f * 3.01, t, lama * .25, keras * .28); };
  const lonceng = (f, t, keras = .16) => { nada(f, t, 1.3, keras); nada(f * 2.4, t, .7, keras * .4); nada(f * 3.8, t, .35, keras * .25); };
  const BUNYI = {
    ketuk: () => { desis(0, .02, .25, 1700); nada(330, 0, .07, .12); },
    lampu: () => { desis(0, .025, .5, 2600, 2); petik(659, .07); petik(988, .2, .24, 1.2); },
    redup: () => { petik(247, 0, .2, .45); petik(196, .16, .2, .6); },
    hore: () => [523, 659, 784, 1047, 1319].forEach((f, i) => petik(f, i * .09, .24, i === 4 ? 1.6 : .7)),
    pagi: () => { [[0, 3100], [.14, 3500], [.28, 3200], [.95, 3700], [1.08, 3300], [1.9, 3400], [2.02, 3800], [2.14, 3500]].forEach(([t, f]) => nada(f, t, .1, .05, 'sine', f * 1.22)); petik(392, .1, .16, 1.8); petik(494, .3, .16, 1.8); petik(587, .5, .16, 2); },
    koin: () => { lonceng(1976, 0, .1); lonceng(2637, .09, .1); lonceng(2349, .2, .06); },
    struk: () => { for (let i = 0; i < 9; i++) desis(i * .075, .05, .2, 2400 + (i % 3) * 500, 3); desis(.74, .12, .3, 5200, .7); },
    kertas: () => desis(0, .24, .3, 4200, .6),
    bel: () => lonceng(1568, 0),
    pintu: () => { lonceng(1760, 0, .1); lonceng(2093, .12, .09); lonceng(1760, .26, .06); },
    detik: () => desis(0, .015, .35, 3000, 4)
  };
  function musik() {
    if (!MUSIK) return;
    if (!lagu) { lagu = new Audio(ASET + MUSIK); lagu.loop = true; lagu.volume = .22; }
    if (hidup) lagu.play().catch(() => {}); else lagu.pause();
  }
  return {
    get hidup() { return hidup; },
    main(n, tunda = 0) { if (!hidup || !BUNYI[n]) return; try { if (!siap()) return; musik(); setTimeout(() => { if (hidup) BUNYI[n](); }, tunda); } catch { /* bermain tanpa suara */ } },
    ganti() { hidup = !hidup; try { localStorage.setItem('thinking-lab-suara', hidup ? 'hidup' : 'mati'); } catch { /* cukup untuk kali ini */ } musik(); if (hidup) this.main('ketuk'); return hidup; }
  };
})();
