import { localStorage } from '@zos/storage'
import { MULA, SET } from './zikir'
import { NIAT } from './niat'
import { barisHariIni, hari } from './waktu'

function baca(kunci, asal) {
  try {
    const v = localStorage.getItem(kunci)
    return v ? JSON.parse(v) : asal
  } catch (e) {
    return asal
  }
}
const tulis = (kunci, v) => localStorage.setItem(kunci, JSON.stringify(v))

export function bacaZikir() {
  const k = baca('zikir', MULA)
  return SET[k.set] && SET[k.set].langkah[k.langkah] ? k : MULA
}
export const simpanZikir = (k) => tulis('zikir', k)

// { kod, label } atau null jika belum dipilih
export const bacaZon = () => baca('zon', null)
export const simpanZon = (z) => tulis('zon', z)

// Hanya guna data yang sepadan dengan zon semasa
export function bacaBaris() {
  const zon = bacaZon()
  const d = baca('waktu', null)
  return zon && d && d.zon === zon.kod ? d.baris : []
}
export const simpanWaktu = (d) => tulis('waktu', d)

export const bacaGetaran = () => baca('getaran', true)
export const simpanGetaran = (v) => tulis('getaran', v)

// Jumlah zikir hari ini, bermula semula setiap tengah malam
const kiniHari = () => hari(Math.floor(Date.now() / 1000))
export function bacaJumlah() {
  const j = baca('jumlah', null)
  return j && j.hari === kiniHari() ? j.n : 0
}
export function tambahJumlah() {
  const n = bacaJumlah() + 1
  tulis('jumlah', { hari: kiniHari(), n })
  return n
}

// Pilihan puasa ikut hari: { [hari]: true | false }. Hari yang sudah lepas dibuang.
export const bacaPuasa = () => baca('puasa', {})
export function simpanPuasa(h, v) {
  const p = bacaPuasa()
  const baru = { [h]: v }
  Object.keys(p).forEach((x) => {
    if (Number(x) >= kiniHari() && Number(x) !== h) baru[x] = p[x]
  })
  tulis('puasa', baru)
}
export const bacaSahur = () => baca('sahur', true)
export const simpanSahur = (v) => tulis('sahur', v)

// Pelarasan tarikh Hijrah apabila pengisytiharan rasmi berbeza daripada takwim.
// Gugur sendiri apabila takwim dibetulkan, atau selepas 35 hari.
export function bacaLaras(baris) {
  const l = baca('laras', null)
  if (!l || !l.n || kiniHari() - l.hari > 35) return 0
  const b = baris.filter((x) => hari(x[2]) === l.hari)[0]
  return b && b[7] !== l.asal ? 0 : l.n
}
export function simpanLaras(baris, n) {
  const b = barisHariIni(baris, Math.floor(Date.now() / 1000))
  if (b) tulis('laras', { n, hari: kiniHari(), asal: b[7] })
}

// Jejak solat: hanya hari ini dan semalam disimpan
export const bacaJejak = (h) => baca('jejak', {})[h] || 0
export function simpanJejak(h, mask) {
  const j = baca('jejak', {})
  const baru = { [h]: mask }
  Object.keys(j).forEach((x) => {
    if (Number(x) >= kiniHari() - 1 && Number(x) !== h) baru[x] = j[x]
  })
  tulis('jejak', baru)
}

// Baki qada bagi lima solat fardu
export const bacaQada = () => baca('qada', [0, 0, 0, 0, 0])
export const simpanQada = (q) => tulis('qada', q)

// Nombor niat dalam lib/niat.js
export function bacaNiat() {
  const n = baca('niat', 0)
  return NIAT[n] ? n : 0
}
export const simpanNiat = (n) => tulis('niat', n)
