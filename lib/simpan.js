import { localStorage } from '@zos/storage'
import { MULA, SET } from './zikir'
import { hari } from './waktu'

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
