import { W } from './gaya'

// Zikir pagi dan petang. Rujukan: Hisn al-Muslim 86, 87, 91 dan 97.
// panjang: teks Arab lebih besar, nombor lebih kecil.
const BISMILLAH = { teks: 'Bismillah...', sasaran: 3, warna: W.hijau, cahaya: 'cahaya_hijau.png', imej: 'p_bismillah.png', panjang: true }
const RADITU = { teks: 'Raditu billah...', sasaran: 3, warna: W.emas, cahaya: 'cahaya_emas.png', imej: 'p_raditu.png', panjang: true }
const AUZU = { teks: "A'uzu bikalimat...", sasaran: 3, warna: W.ungu, cahaya: 'cahaya_ungu.png', imej: 'p_auzu.png', panjang: true }
const SUBHANALLAH_100 = { teks: 'Wa bihamdih', sasaran: 100, warna: W.biru, cahaya: 'cahaya_biru.png', imej: 'z_wabihamdih.png' }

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
  // Tambah set baru di hujung sahaja: kiraan yang disimpan merujuk nombor set
  { nama: 'Zikir pagi', kad: 'z_pagi.png', langkah: [BISMILLAH, RADITU, SUBHANALLAH_100] },
  { nama: 'Zikir petang', kad: 'z_petang.png', langkah: [BISMILLAH, RADITU, AUZU, SUBHANALLAH_100] },
]
const PAGI = 5
const PETANG = 6

// Susunan paparan: zikir pagi di atas dari Subuh ke Zohor, zikir petang dari Asar ke Isyak
export function susunan(b, kini) {
  const semua = SET.map((_, i) => i)
  const atas = !b ? -1 : kini >= b[0] && kini < b[2] ? PAGI : kini >= b[3] && kini < b[5] ? PETANG : -1
  return atas < 0 ? semua : [atas].concat(semua.filter((i) => i !== atas))
}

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

// '33 x 3', '4 bacaan', '100' atau 'tanpa had'
export function ringkasan({ langkah }) {
  const { sasaran } = langkah[0]
  if (langkah.some((l) => l.sasaran !== sasaran)) return langkah.length + ' bacaan'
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
