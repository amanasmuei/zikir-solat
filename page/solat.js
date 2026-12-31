import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { replace } from '@zos/router'
import { BasePage } from '@zeppos/zml/base-page'
import { bacaBaris, bacaGetaran, bacaZon, simpanGetaran } from '../lib/simpan'
import { NAMA, baki, barisHariIni, jam, seterusnya } from '../lib/waktu'
import { kemasKini } from '../lib/muat'
import { jadualkan } from '../lib/penggera'
import { W } from '../lib/gaya'

const Y0 = 120 // baris pertama
const TINGGI = 48

const teks = (x, y, w, h, text_size, color, align_h, text) =>
  hmUI.createWidget(hmUI.widget.TEXT, {
    x: px(x), y: px(y), w: px(w), h: px(h), text_size: px(text_size),
    color, text, align_h, align_v: hmUI.align.CENTER_V,
  })
const butang = (y, text, color, click_func) => {
  const letak = { x: px(80), y: px(y), w: px(320), h: px(72) }
  const b = hmUI.createWidget(hmUI.widget.BUTTON, {
    ...letak, radius: px(36), text_size: px(26), color, text,
    normal_color: W.kad, press_color: W.kadTekan, click_func,
  })
  return (t, c) => b.setProperty(hmUI.prop.MORE, { ...letak, text: t, color: c })
}
const getaran = () => (bacaGetaran() ? ['Getaran: Hidup', W.hijau] : ['Getaran: Tutup', W.malap])

Page(
  BasePage({
    state: { mesej: '' },

    build() {
      const s = this.state
      const { CENTER_H, LEFT, RIGHT } = hmUI.align
      const zon = bacaZon()
      teks(120, 30, 240, 32, 22, W.malap, CENTER_H, zon ? zon.label : 'Waktu solat')
      s.tajuk = teks(80, 64, 320, 44, 30, W.hijau, CENTER_H, '')

      s.sorot = hmUI.createWidget(hmUI.widget.FILL_RECT, { ...this.kotak(0), color: W.kadAktif })
      s.waktu = NAMA.map((n, i) => {
        const y = Y0 + i * TINGGI
        return [teks(88, y, 140, TINGGI, 30, W.putih, LEFT, n), teks(222, y, 170, TINGGI, 30, W.putih, RIGHT, '')]
      })

      const [t, c] = getaran()
      const setGetar = butang(440, t, c, () => {
        simpanGetaran(!bacaGetaran())
        jadualkan()
        setGetar(...getaran())
      })
      butang(524, zon ? 'Tukar zon' : 'Pilih zon', W.putih, () => replace({ url: 'page/zon' }))
      if (zon) butang(608, 'Kemas kini', W.putih, () => this.muat(true))
      teks(90, 690, 300, 110, 20, W.malap, CENTER_H, 'Data: JAKIM')

      this.lukis()
      s.detik = setInterval(() => this.lukis(), 5000)
      if (zon) this.muat(false)
    },

    // Kotak sorotan bagi baris i. Baris -1 menyembunyikannya.
    kotak(i) {
      return i < 0
        ? { x: 0, y: 0, w: 1, h: 1, radius: 0 }
        : { x: px(68), y: px(Y0 + i * TINGGI), w: px(344), h: px(TINGGI), radius: px(24) }
    },

    muat(paksa) {
      const s = this.state
      if (s.sibuk) return
      s.sibuk = true
      if (paksa || !bacaBaris().length) this.beritahu('Memuat turun...')
      kemasKini(this, paksa).then(
        (baru) => this.siap(baru ? 'Dikemas kini' : ''),
        () => this.siap('Gagal, semak telefon'),
      )
    },
    siap(mesej) {
      this.state.sibuk = false
      if (this.state.tamat) return
      this.beritahu(mesej)
      // Kembali kepada kiraan detik selepas 4 saat
      if (mesej) this.state.padam = setTimeout(() => this.beritahu(''), 4000)
    },
    beritahu(mesej) {
      clearTimeout(this.state.padam)
      this.state.mesej = mesej
      this.lukis()
    },

    lukis() {
      const s = this.state
      const baris = bacaBaris()
      const kini = Math.floor(Date.now() / 1000)
      const hariIni = barisHariIni(baris, kini)
      const n = seterusnya(baris, kini, 1)[0]
      const aktif = hariIni && n ? hariIni.indexOf(n.masa) : -1
      s.tajuk.setProperty(
        hmUI.prop.TEXT,
        s.mesej || (n ? n.nama + ' ' + baki(n.masa - kini) : bacaZon() ? 'Perlu kemas kini' : 'Leret, pilih zon'),
      )
      s.sorot.setProperty(hmUI.prop.MORE, { ...this.kotak(aktif), color: W.kadAktif })
      s.waktu.forEach((w, i) => {
        const color = i === aktif ? W.hijau : hariIni && hariIni[i] <= kini ? W.lepas : W.putih
        w[0].setProperty(hmUI.prop.MORE, { color })
        w[1].setProperty(hmUI.prop.MORE, { color, text: hariIni ? jam(hariIni[i]) : '--' })
      })
    },

    onDestroy() {
      const s = this.state
      s.tamat = true
      clearInterval(s.detik)
      clearTimeout(s.padam)
    },
  }),
)
