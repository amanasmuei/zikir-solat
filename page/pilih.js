import { align } from '@zos/ui'
import { back } from '@zos/router'
import { SET, pilihSet, ringkasan } from '../lib/zikir'
import { bacaZikir, simpanZikir } from '../lib/simpan'
import { hentiSemua } from '../lib/gerak'
import { butang, imej, muncul, teks } from '../lib/widget'
import { W } from '../lib/gaya'

const JARAK = 112

Page({
  build() {
    const kini = bacaZikir().set
    const kiri = { align_h: align.LEFT }
    muncul('tajuk', teks(90, 44, 300, 44, 28, W.malap, 'Pilih zikir'), 44, { jarak: -10 })
    SET.forEach((set, i) => {
      const y = 104 + i * JARAK
      const l = set.langkah[0]
      imej(40, y, 400, 100, i === kini ? 'kad_aktif.png' : 'kad0.png')
      const isi = [
        [teks(72, y + 16, 170, 38, 28, W.putih, set.nama, kiri), y + 16],
        [teks(72, y + 54, 170, 30, 21, l.warna, ringkasan(set), kiri), y + 54],
        [imej(222, y + 19, 216, 62, l.imej), y + 19],
      ]
      isi.forEach(([w, wy], j) => muncul('kad' + i + j, w, wy, { tunda: 60 + i * 70, jarak: 24 }))
      // Butang lutsinar di atas supaya seluruh kad boleh ditekan
      butang(40, y, 400, 100, 'kosong.png', 'kad_tekan.png', () => {
        if (i !== kini) simpanZikir(pilihSet(i)) // set sama: kiraan dikekalkan
        back()
      })
    })
    teks(0, 104 + SET.length * JARAK, 480, 110, 20, W.malap, ' ')
  },

  onDestroy() {
    hentiSemua()
  },
})
