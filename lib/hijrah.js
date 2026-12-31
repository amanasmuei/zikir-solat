// Tarikh Hijrah, hari penting dan status puasa. Tiada API jam di sini.
// Tarikh asal datang daripada takwim JAKIM: baris[7] = 14480901 bermaksud 1 Ramadan 1448.
import { barisHariIni, hari } from './waktu'

export const BULAN = [
  'Muharam', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir',
  'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijjah',
]
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']
const RAMADAN = 9
const SEHARI = 86400

export const hariMinggu = (saat) => (hari(saat) + 4) % 7 // 1 Januari 1970 ialah Khamis
export const namaHari = (saat) => HARI[hariMinggu(saat)]

// laras -1: bulan bermula lewat sehari daripada takwim. laras 1: awal sehari.
export function hijrah(baris, laras = 0) {
  const n = baris && baris[7]
  if (!n) return null
  let t = Math.floor(n / 10000)
  let b = Math.floor(n / 100) % 100
  let h = (n % 100) + laras
  if (h < 1) {
    h = 30
    b -= 1
  } else if (h > 30) {
    h = 1
    b += 1
  }
  if (b < 1) {
    b = 12
    t -= 1
  } else if (b > 12) {
    b = 1
    t += 1
  }
  return { t, b, h }
}

export const tulisHijrah = (x) => x.h + ' ' + BULAN[x.b - 1] + ' ' + x.t

// Hari Hijrah bermula pada waktu Maghrib
export function hijrahKini(baris, kini, laras) {
  const ini = barisHariIni(baris, kini)
  const malam = !!ini && kini >= ini[4]
  const x = hijrah(malam ? barisHariIni(baris, kini + SEHARI) : ini, laras)
  return x && { ...x, malam }
}

const TETAP = {
  '1/1': 'Awal Muharam', '1/9': 'Hari Tasua', '1/10': 'Hari Asyura', '3/12': 'Maulidur Rasul',
  '7/27': 'Israk dan Mikraj', '8/15': 'Nisfu Syaaban', '9/1': 'Awal Ramadan', '9/17': 'Nuzul al-Quran',
  '10/1': 'Aidilfitri', '12/9': 'Hari Arafah', '12/10': 'Aidiladha',
  '12/11': 'Hari Tasyrik', '12/12': 'Hari Tasyrik', '12/13': 'Hari Tasyrik',
}
export function hariPenting(x) {
  if (!x) return ''
  return TETAP[x.b + '/' + x.h] || (x.h >= 13 && x.h <= 15 && x.b !== RAMADAN ? 'Ayyamul Bidh' : '')
}

// Dua hari raya dan hari Tasyrik: haram berpuasa
export const haramPuasa = (x) => !!x && ((x.b === 10 && x.h === 1) || (x.b === 12 && x.h >= 10 && x.h <= 13))

// Nota ringkas bagi satu hari, termasuk puasa sunat mingguan
export function nota(b, laras) {
  const x = hijrah(b, laras)
  if (!x) return ''
  const penting = hariPenting(x)
  if (penting) return penting
  if (x.b === RAMADAN) return 'Hari ke-' + x.h + ' Ramadan'
  const m = hariMinggu(b[2])
  return m === 1 || m === 4 ? 'Puasa sunat ' + HARI[m] : ''
}

// Hari penting akan datang. Hari berturut-turut yang sama nama digabungkan.
export function akanDatang(baris, kini, laras, n) {
  const hasil = []
  let dulu = ''
  baris.forEach((b) => {
    const nama = hariPenting(hijrah(b, laras))
    const beza = hari(b[2]) - hari(kini)
    if (nama && nama !== dulu && beza > 0) hasil.push({ nama, beza })
    dulu = nama
  })
  return hasil.slice(0, n)
}

// Ramadan: puasa secara lalai. Hari lain hanya jika dihidupkan. pilihan = { [hari]: true | false }
export function berpuasa(b, pilihan, laras) {
  if (!b) return false
  const p = pilihan[hari(b[2])]
  const x = hijrah(b, laras)
  return p === undefined ? !!x && x.b === RAMADAN : p
}

// Baris yang dirujuk oleh suis puasa: hari ini, atau esok selepas Maghrib
export function barisPuasa(baris, kini) {
  const ini = barisHariIni(baris, kini)
  return ini && kini >= ini[4] ? barisHariIni(baris, kini + SEHARI) : ini
}

// Fasa puasa sekarang: sahur, imsak, puasa atau berbuka. null jika tidak berpuasa.
export function statusPuasa(baris, kini, pilihan, laras) {
  const ini = barisHariIni(baris, kini)
  if (!ini || !ini[6]) return null
  if (berpuasa(ini, pilihan, laras) && kini < ini[5]) {
    if (kini < ini[6]) return { fasa: 'sahur', nama: 'Imsak', mula: ini[4] - SEHARI, ke: ini[6] }
    if (kini < ini[0]) return { fasa: 'imsak', nama: 'Subuh', mula: ini[6], ke: ini[0] }
    if (kini < ini[4]) return { fasa: 'puasa', nama: 'Berbuka', mula: ini[0], ke: ini[4] }
    return { fasa: 'berbuka', nama: 'Berbuka', mula: ini[4], ke: ini[4] }
  }
  const esok = barisHariIni(baris, kini + SEHARI)
  if (kini < ini[4] || !berpuasa(esok, pilihan, laras)) return null
  return { fasa: 'sahur', nama: 'Imsak', mula: ini[4], ke: esok[6] }
}
