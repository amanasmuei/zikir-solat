// Tambah atau ubah set zikir di sini. sasaran 0 = kira tanpa had.
export const SET = [
  {
    nama: 'Lepas solat',
    langkah: [
      { teks: 'Subhanallah', sasaran: 33 },
      { teks: 'Alhamdulillah', sasaran: 33 },
      { teks: 'Allahu Akbar', sasaran: 33 },
    ],
  },
  { nama: 'Istighfar', langkah: [{ teks: 'Astaghfirullah', sasaran: 100 }] },
  { nama: 'Selawat', langkah: [{ teks: 'Selawat', sasaran: 100 }] },
  { nama: 'Tahlil', langkah: [{ teks: 'La ilaha illallah', sasaran: 100 }] },
  { nama: 'Bebas', langkah: [{ teks: 'Zikir bebas', sasaran: 0 }] },
]

export const MULA = { set: 0, langkah: 0, kira: 0, selesai: false }

// Satu tekanan. Pulangkan keadaan baru dan jenis getaran.
export function tekan(k) {
  // Selepas set tamat, tekanan seterusnya mulakan set semula
  const asas = k.selesai ? { set: k.set, langkah: 0, kira: 0, selesai: false } : k
  const { langkah } = SET[asas.set]
  const { sasaran } = langkah[asas.langkah]
  // Langkah sebelum ini sudah penuh: masuk langkah berikutnya
  if (sasaran && asas.kira >= sasaran) {
    return { k: { set: asas.set, langkah: asas.langkah + 1, kira: 1, selesai: false }, getar: 'biasa' }
  }
  const kira = asas.kira + 1
  const penuh = sasaran > 0 && kira === sasaran
  const selesai = penuh && asas.langkah === langkah.length - 1
  return {
    k: { set: asas.set, langkah: asas.langkah, kira, selesai },
    getar: selesai ? 'tamat' : penuh ? 'penuh' : 'biasa',
  }
}

export const tukarSet = (k) => ({ set: (k.set + 1) % SET.length, langkah: 0, kira: 0, selesai: false })
export const semula = (k) => ({ set: k.set, langkah: 0, kira: 0, selesai: false })
