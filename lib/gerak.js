// Enjin animasi kecil. Satu pemasa untuk semua gerakan, dan ia berhenti
// sendiri apabila tiada yang bergerak supaya bateri tidak digunakan semasa skrin diam.
const BINGKAI = 33 // ms, kira-kira 30 bingkai sesaat

export const keluar = (t) => 1 - Math.pow(1 - t, 3)
export const lembut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const rata = (t) => t

const aktif = {}
let pemasa = null

function langkah() {
  const kini = Date.now()
  Object.keys(aktif).forEach((nama) => {
    const g = aktif[nama]
    if (!g) return // dihentikan oleh gerakan lain dalam bingkai ini
    const t = (kini - g.mula) / g.tempoh
    if (t < 0) return
    if (t < 1) {
      g.ubah(g.dari + (g.ke - g.dari) * g.lengkung(t))
      return
    }
    delete aktif[nama]
    g.ubah(g.ke)
    if (g.siap) g.siap()
  })
  if (!Object.keys(aktif).length) hentiSemua()
}

// Gerakkan satu nilai. Nama yang sama menggantikan gerakan sebelumnya,
// jadi tekanan pantas tidak bertindih.
export function gerak(nama, { dari = 0, ke = 1, tempoh = 200, tunda = 0, lengkung = keluar, ubah, siap }) {
  aktif[nama] = { dari, ke, tempoh, lengkung, ubah, siap, mula: Date.now() + tunda }
  ubah(dari)
  if (!pemasa) pemasa = setInterval(langkah, BINGKAI)
}

export function hentiSemua() {
  Object.keys(aktif).forEach((nama) => delete aktif[nama])
  if (pemasa) clearInterval(pemasa)
  pemasa = null
}
