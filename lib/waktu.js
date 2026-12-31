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

// baris = [[subuh, syuruk, zohor, asar, maghrib, isyak], ...] ikut tarikh
export function barisHariIni(baris, kini) {
  return baris.filter((b) => hari(b[2]) === hari(kini))[0] || null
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
  return hari(baris[baris.length - 1][2]) - hari(kini) < 7
}
