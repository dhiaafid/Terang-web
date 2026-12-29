// Hitungan "Berapa Biaya Ganti Orang?". Tanpa tampilan, agar mudah diperiksa.
const Hitung = {
  // Anggapan awal. Bukan angka penelitian, dan semuanya dapat diubah pemain.
  awal: { cari: 25, tutup: 50, belajar: 35, bulan: 2 },
  // Rentang: setiap persentase digeser sebanyak ini ke bawah dan ke atas.
  geser: { cari: 10, tutup: 15, belajar: 10 },

  // Biaya mengganti SATU orang. Satu bulan dihitung empat minggu.
  perOrang({ gaji, minggu }, a) {
    const cari = gaji * a.cari / 100;
    const kosong = gaji * (minggu / 4) * a.tutup / 100;
    const belajar = gaji * a.bulan * a.belajar / 100;
    return { cari, kosong, belajar, jumlah: cari + kosong + belajar };
  },

  rentang(d, a) {
    const ke = arah => {
      const b = { ...a };
      for (const k in this.geser) b[k] = Math.min(100, Math.max(0, a[k] + arah * this.geser[k]));
      return this.perOrang(d, b).jumlah;
    };
    return { rendah: ke(-1), tinggi: ke(1) };
  },

  // Hitungan setahun. Apabila belum ada yang keluar, dihitung andai satu orang keluar.
  setahun(d, a) {
    const n = Math.max(1, d.keluar), dini = Math.min(d.dini, d.keluar);
    const satu = this.perOrang(d, a), r = this.rentang(d, a);
    return {
      n, dini, satu, r,
      cari: n * satu.cari, kosong: n * satu.kosong, belajar: n * satu.belajar,
      jumlah: n * satu.jumlah, rendah: n * r.rendah, tinggi: n * r.tinggi,
      dariDini: dini * satu.jumlah,
      gajiTakDibayar: n * d.gaji * d.minggu / 4
    };
  },

  // Satu keputusan dan akibatnya pada dua sisi.
  // k = jumlah orang yang jadi bertahan (tunggu, dampingi) atau yang jadi keluar lagi (cepat).
  keputusan(pilih, k, d, a) {
    const { n, satu } = this.setahun(d, a), c = satu.jumlah;
    const seminggu = d.gaji / 4 * a.tutup / 100;
    if (pilih === 'cepat') {
      const berkurang = n * seminggu, tiap = c - seminggu;
      return { bertambah: k * tiap, berkurang, tiap, impas: Math.max(1, Math.ceil(berkurang / tiap - 1e-9)) };
    }
    // Pendampingan: 1 dari 8 jam kerja, selama 2 bulan.
    const e = pilih === 'tunggu' ? seminggu : d.gaji * 2 / 8;
    return { bertambah: (n - k) * e, berkurang: k * c, tiap: e, impas: Math.max(1, Math.ceil(n * e / (c + e) - 1e-9)) };
  }
};
if (typeof module !== 'undefined') module.exports = Hitung;
