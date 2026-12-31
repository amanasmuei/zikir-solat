// Dibangunkan oleh penggera: masuk waktu solat, sahur dan imsak
import { notify } from '@zos/notification'
import { bacaBaris, bacaGetaran, bacaLaras, bacaPuasa, bacaZon } from '../lib/simpan'
import { berpuasa, hariPenting, hijrah } from '../lib/hijrah'
import { barisHariIni, jam } from '../lib/waktu'
import { jadualkan } from '../lib/penggera'

function pesanan(nama) {
  const kini = Math.floor(Date.now() / 1000)
  const baris = bacaBaris()
  const ini = barisHariIni(baris, kini)
  const laras = bacaLaras(baris)
  const zon = bacaZon()
  const tempat = zon ? zon.label : 'Waktu solat'

  if (nama === 'Sahur') return ['Waktu sahur', ini ? 'Imsak ' + jam(ini[6]) : 'Selamat bersahur']
  if (nama === 'Imsak') return ['Imsak', ini ? 'Subuh ' + jam(ini[0]) : 'Subuh hampir masuk']
  if (nama === 'Maghrib' && berpuasa(ini, bacaPuasa(), laras)) {
    return ['Waktu berbuka', "Zahabaz zama-u wabtallatil 'uruq, wa thabatal ajru insya-Allah"]
  }
  let isi = tempat
  if (nama === 'Subuh') isi += '. Zikir pagi sedia untuk dibaca.'
  if (nama === 'Asar') isi += '. Zikir petang sedia untuk dibaca.'
  if (nama === 'Isyak') {
    const esok = hariPenting(hijrah(barisHariIni(baris, kini + 86400), laras))
    if (esok) isi += '. Esok: ' + esok
  }
  return ['Masuk waktu ' + (nama || 'solat'), isi]
}

AppService({
  onInit(nama) {
    if (!bacaGetaran()) return
    const [title, content] = pesanan(nama)
    notify({ title, content, actions: [], vibrate: 5 })
    if (jadualkan() < 5) {
      notify({
        title: 'Data waktu solat hampir habis',
        content: 'Buka app Zikir Solat berdekatan telefon untuk kemas kini.',
        actions: [],
      })
    }
  },
})
