import { localStorage } from '@zos/storage'
import { MULA, SET } from './zikir'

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
