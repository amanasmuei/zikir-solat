// Logik waktu solat. Tiada API jam di sini, jadi boleh diuji dengan Node.
export const NAMA = ['Subuh', 'Syuruk', 'Zohor', 'Asar', 'Maghrib', 'Isyak']
const SYURUK = 1
const MYT = 8 * 3600 // Malaysia sentiasa UTC+8

const dua = (n) => (n < 10 ? '0' + n : '' + n)

// Nombor hari kalendar Malaysia bagi satu masa (saat Unix)
export const hari = (saat) => Math.floor((saat + MYT) / 86400)

export function jam(saat) {
  const d = new Date((saat + MYT) * 1000)
  const h = d.getUTCHours()
  return (h % 12 || 12) + ':' + dua(d.getUTCMinutes()) + (h < 12 ? ' pagi' : h < 14 ? ' tgh' : h < 19 ? ' ptg' : ' mlm')
}

export function baki(saat) {
  const minit = Math.max(1, Math.ceil(saat / 60))
  const h = Math.floor(minit / 60)
  return h ? h + ' jam ' + (minit % 60) + ' min lagi' : minit + ' min lagi'
}

// baris = [[subuh, syuruk, zohor, asar, maghrib, isyak, imsak, hijrah], ...] ikut tarikh
export function barisHariIni(baris, kini) {
  return baris.filter((b) => hari(b[2]) === hari(kini))[0] || null
}

// Baris untuk dipaparkan: selepas Isyak, tunjuk waktu esok jika ada
export function barisPapar(baris, kini) {
  const ini = barisHariIni(baris, kini)
  const esok = ini && kini >= ini[5] ? barisHariIni(baris, kini + 86400) : null
  return { waktu: esok || ini, esok: !!esok }
}

// n solat fardu seterusnya (syuruk tidak dikira)
export function seterusnya(baris, kini, n) {
  const hasil = []
  for (let i = 0; i < baris.length && hasil.length < n; i++) {
    for (let j = 0; j < 6 && hasil.length < n; j++) {
      if (j !== SYURUK && baris[i][j] > kini) hasil.push({ nama: NAMA[j], masa: baris[i][j] })
    }
  }
  return hasil
}

// Perlu muat turun semula? Ya jika data tinggal kurang 7 hari.
export function perluKemasKini(baris, kini) {
  if (!baris.length || !barisHariIni(baris, kini)) return true
  if (baris[0].length < 8) return true // data versi lama, tanpa imsak dan Hijrah
  return hari(baris[baris.length - 1][2]) - hari(kini) < 7
}

// Langit semasa dan kedudukan matahari atau bulan (0 = baru mula, 1 = hampir tamat)
const LANGIT = ['malam', 'subuh', 'pagi', 'tengahari', 'petang', 'maghrib', 'malam']
export function langit(baris, kini) {
  const b = barisHariIni(baris, kini)
  if (!b) return { nama: 'malam', bahagian: 0.5, siang: false }
  const i = b.slice(0, 6).filter((t) => t <= kini).length // bilangan waktu yang sudah masuk
  const mula = i ? b[i - 1] : b[5] - 86400
  const akhir = i < 6 ? b[i] : b[0] + 86400
  return { nama: LANGIT[i], bahagian: Math.min(1, Math.max(0, (kini - mula) / (akhir - mula))), siang: i >= 2 && i <= 4 }
}
