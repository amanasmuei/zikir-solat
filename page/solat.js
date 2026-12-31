import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { replace } from '@zos/router'
import { BasePage } from '@zeppos/zml/base-page'
import { bacaBaris, bacaGetaran, bacaZon, simpanGetaran } from '../lib/simpan'
import { NAMA, barisHariIni, jam, seterusnya } from '../lib/waktu'
import { kemasKini } from '../lib/muat'
import { jadualkan } from '../lib/penggera'
import { W } from '../lib/gaya'

const teks = (x, y, w, h, text_size, color, align_h, text) =>
  hmUI.createWidget(hmUI.widget.TEXT, {
    x: px(x), y: px(y), w: px(w), h: px(h), text_size: px(text_size),
    color, text, align_h, align_v: hmUI.align.CENTER_V,
  })
const butang = (y, text, click_func) => {
  const gaya = {
    x: px(90), y: px(y), w: px(300), h: px(64), radius: px(32),
    text_size: px(26), color: W.putih,
    normal_color: W.kelabu, press_color: W.kelabuTekan, click_func,
  }
  const b = hmUI.createWidget(hmUI.widget.BUTTON, { ...gaya, text })
  return (t) => b.setProperty(hmUI.prop.MORE, { ...gaya, text: t })
}
const labelGetaran = () => (bacaGetaran() ? 'Getaran: Hidup' : 'Getaran: Tutup')

Page(
  BasePage({
    state: {},

    build() {
      const s = this.state
      const zon = bacaZon()
      teks(110, 34, 260, 36, 26, W.hijau, hmUI.align.CENTER_H, zon ? zon.label : 'Belum pilih zon')
      s.status = teks(90, 70, 300, 30, 20, W.malap, hmUI.align.CENTER_H, '')
      s.waktu = NAMA.map((n, i) => {
        const y = 106 + i * 50
        return [
          teks(80, y, 150, 50, 30, W.putih, hmUI.align.LEFT, n),
          teks(230, y, 170, 50, 30, W.putih, hmUI.align.RIGHT, '--'),
        ]
      })
      s.labelGetar = butang(424, labelGetaran(), () => {
        simpanGetaran(!bacaGetaran())
        jadualkan()
        s.labelGetar(labelGetaran())
      })
      butang(504, zon ? 'Tukar zon' : 'Pilih zon', () => replace({ url: 'page/zon' }))
      if (zon) butang(584, 'Kemas kini', () => this.muat(true))
      teks(90, 660, 300, 90, 20, W.malap, hmUI.align.CENTER_H, 'Data: JAKIM')

      this.lukis()
      if (zon) this.muat(false)
      else s.status.setProperty(hmUI.prop.TEXT, 'Leret ke bawah')
    },

    muat(paksa) {
      const s = this.state
      if (s.sibuk) return
      s.sibuk = true
      if (paksa || !bacaBaris().length) s.status.setProperty(hmUI.prop.TEXT, 'Memuat turun...')
      kemasKini(this, paksa).then(
        (baru) => this.siap(baru ? 'Dikemas kini' : ''),
        () => this.siap('Gagal. Semak telefon'),
      )
    },
    siap(mesej) {
      const s = this.state
      s.sibuk = false
      if (s.tamat) return
      this.lukis()
      s.status.setProperty(hmUI.prop.TEXT, mesej)
    },

    lukis() {
      const baris = bacaBaris()
      const kini = Math.floor(Date.now() / 1000)
      const hariIni = barisHariIni(baris, kini)
      const n = seterusnya(baris, kini, 1)[0]
      this.state.waktu.forEach((w, i) => {
        const color = hariIni && n && hariIni[i] === n.masa ? W.hijau : W.putih
        w[0].setProperty(hmUI.prop.MORE, { color })
        w[1].setProperty(hmUI.prop.MORE, { color, text: hariIni ? jam(hariIni[i]) : '--' })
      })
    },

    onDestroy() {
      this.state.tamat = true
    },
  }),
)
