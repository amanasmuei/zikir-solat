import { W } from './gaya'

// Tambah atau ubah set zikir di sini. sasaran 0 = kira tanpa had.
export const SET = [
  {
    nama: 'Lepas solat',
    langkah: [
      { teks: 'Subhanallah', sasaran: 33, warna: W.hijau, cahaya: 'cahaya_hijau.png', imej: 'z_subhanallah.png' },
      { teks: 'Alhamdulillah', sasaran: 33, warna: W.emas, cahaya: 'cahaya_emas.png', imej: 'z_alhamdulillah.png' },
      { teks: 'Allahu Akbar', sasaran: 33, warna: W.biru, cahaya: 'cahaya_biru.png', imej: 'z_allahuakbar.png' },
    ],
  },
  { nama: 'Istighfar', langkah: [{ teks: 'Astaghfirullah', sasaran: 100, warna: W.ungu, cahaya: 'cahaya_ungu.png', imej: 'z_istighfar.png' }] },
  { nama: 'Selawat', langkah: [{ teks: 'Selawat', sasaran: 100, warna: W.emas, cahaya: 'cahaya_emas.png', imej: 'z_selawat.png' }] },
  { nama: 'Tahlil', langkah: [{ teks: 'La ilaha illallah', sasaran: 100, warna: W.hijau, cahaya: 'cahaya_hijau.png', imej: 'z_tahlil.png' }] },
  { nama: 'Bebas', langkah: [{ teks: 'Zikir bebas', sasaran: 0, warna: W.biru, cahaya: 'cahaya_biru.png', imej: 'z_bebas.png' }] },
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

export const pilihSet = (i) => ({ set: i, langkah: 0, kira: 0, selesai: false })

// '33 x 3', '100' atau 'tanpa had'
export function ringkasan({ langkah }) {
  const { sasaran } = langkah[0]
  return !sasaran ? 'tanpa had' : langkah.length > 1 ? sasaran + ' x ' + langkah.length : String(sasaran)
}

// Bilangan manik yang menyala (0 hingga 33)
export function manik(kira, sasaran) {
  if (!kira) return 0
  return sasaran ? Math.max(1, Math.floor((33 * kira) / sasaran)) : ((kira - 1) % 33) + 1
}

// Darjah cincin, sentiasa manik penuh. Kiraan bebas berpusing semula setiap 33.
export function sudut(kira, sasaran) {
  return (360 * manik(kira, sasaran)) / 33
}
