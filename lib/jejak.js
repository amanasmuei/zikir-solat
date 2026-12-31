// Jejak solat fardu. Satu nombor sehari, satu bit bagi setiap solat.
export const FARDU = ['Subuh', 'Zohor', 'Asar', 'Maghrib', 'Isyak']
const LAJUR = [0, 2, 3, 4, 5] // kedudukan dalam baris waktu

export const sudah = (mask, i) => !!(mask & (1 << i))
export const togol = (mask, i) => mask ^ (1 << i)
export const bilangan = (mask) => FARDU.filter((_, i) => sudah(mask, i)).length

// Sudah masuk waktu? b = baris hari itu, null jika tiada data (dibenarkan)
export const masukWaktu = (b, i, kini) => !b || b[LAJUR[i]] <= kini

// Solat yang sedang dalam waktunya, untuk tawaran "Tanda Asar?".
// Sebelum Subuh: Isyak semalam. Antara Syuruk dan Zohor: tiada.
export function solatSemasa(b, kini, hariIni) {
  if (!b) return null
  if (kini < b[0]) return { i: 4, hari: hariIni - 1 }
  if (kini >= b[1] && kini < b[2]) return null
  const i = LAJUR.filter((l) => b[l] <= kini).length - 1
  return { i, hari: hariIni }
}
