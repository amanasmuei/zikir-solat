import { align, prop } from '@zos/ui'
import { px } from '@zos/utils'
import { back, push } from '@zos/router'
import { SET, pilihSet, ringkasan, susunan } from '../lib/zikir'
import { NIAT } from '../lib/niat'
import { bacaBaris, bacaNiat, bacaZikir, simpanZikir } from '../lib/simpan'
import { barisHariIni } from '../lib/waktu'
import { hentiSemua } from '../lib/gerak'
import { butang, imej, muncul, teks } from '../lib/widget'
import { W } from '../lib/gaya'

const JARAK = 112
const Y0 = 200 // kad pertama
const labelNiat = () => 'Untuk: ' + NIAT[bacaNiat()].teks.toLowerCase()

Page({
  state: {},

  build() {
    const kini = bacaZikir().set
    const kiri = { align_h: align.LEFT }
    muncul('tajuk', teks(90, 44, 300, 44, 28, W.malap, 'Pilih zikir'), 44, { jarak: -10 })
    this.state.niat = butang(50, 100, 380, 80, 'baris0.png', 'baris1.png', () => push({ url: 'page/niat' }), {
      text: labelNiat(), text_size: px(25), color: W.emas,
    })
    const masa = Math.floor(Date.now() / 1000)
    susunan(barisHariIni(bacaBaris(), masa), masa).forEach((i, turutan) => {
      const set = SET[i]
      const y = Y0 + turutan * JARAK
      const l = set.langkah[0]
      imej(40, y, 400, 100, i === kini ? 'kad_aktif.png' : 'kad0.png')
      const isi = [
        [teks(72, y + 16, 170, 38, 28, W.putih, set.nama, kiri), y + 16],
        [teks(72, y + 54, 170, 30, 21, l.warna, ringkasan(set), kiri), y + 54],
        [imej(222, y + 19, 216, 62, set.kad || l.imej), y + 19],
      ]
      isi.forEach(([w, wy], j) => muncul('kad' + i + j, w, wy, { tunda: 60 + turutan * 70, jarak: 24 }))
      // Butang lutsinar di atas supaya seluruh kad boleh ditekan
      butang(40, y, 400, 100, 'kad_kosong.png', 'kad_tekan.png', () => {
        if (i !== kini) simpanZikir(pilihSet(i)) // set sama: kiraan dikekalkan
        back()
      })
    })
    teks(0, Y0 + SET.length * JARAK, 480, 110, 20, W.malap, ' ')
  },

  onResume() {
    const { niat } = this.state
    if (niat) niat.setProperty(prop.MORE, { x: px(50), y: px(100), w: px(380), h: px(80), text: labelNiat(), color: W.emas })
  },

  onDestroy() {
    hentiSemua()
  },
})
