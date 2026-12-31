import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { push } from '@zos/router'
import { setPageBrightTime } from '@zos/display'
import { onKey, offKey, KEY_UP, KEY_EVENT_CLICK } from '@zos/interaction'
import { Vibrator, VIBRATOR_SCENE_SHORT_MIDDLE, VIBRATOR_SCENE_DURATION, VIBRATOR_SCENE_STRONG_REMINDER } from '@zos/sensor'
import { BasePage } from '@zeppos/zml/base-page'
import { SET, pilihSet, sudut, tekan } from '../lib/zikir'
import { bacaBaris, bacaJumlah, bacaZikir, bacaZon, simpanZikir, tambahJumlah } from '../lib/simpan'
import { baki, jam, seterusnya } from '../lib/waktu'
import { kemasKini } from '../lib/muat'
import { W } from '../lib/gaya'

const GETAR = {
  biasa: VIBRATOR_SCENE_SHORT_MIDDLE,
  penuh: VIBRATOR_SCENE_DURATION,
  tamat: VIBRATOR_SCENE_STRONG_REMINDER,
}
// Lebih tebal daripada manik; topeng menutup lebihannya
const CINCIN = { x: px(4), y: px(4), w: px(472), h: px(472), line_width: px(56) }
const PIL = { x: px(125), y: px(350), w: px(230), h: px(56) }

const imej = (x, y, w, h, src) =>
  hmUI.createWidget(hmUI.widget.IMG, { x: px(x), y: px(y), w: px(w), h: px(h), src, auto_scale: true })
const teks = (y, h, text_size, color) =>
  hmUI.createWidget(hmUI.widget.TEXT, {
    x: px(100), y: px(y), w: px(280), h: px(h),
    text_size: px(text_size), color, text: '',
    align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
  })
const ikon = (x, nama, click_func) =>
  hmUI.createWidget(hmUI.widget.BUTTON, {
    x: px(x), y: px(208), w: px(64), h: px(64), text: '',
    normal_src: nama + '0.png', press_src: nama + '1.png', click_func,
  })

Page(
  BasePage({
    state: {},

    build() {
      const s = this.state
      s.k = bacaZikir()
      s.baris = bacaBaris()
      s.getar = new Vibrator()
      setPageBrightTime({ brightTime: 60000 })

      // Cincin tasbih: dua lengkok di bawah topeng yang berlubang 33 manik
      hmUI.createWidget(hmUI.widget.ARC, { ...CINCIN, start_angle: 0, end_angle: 360, color: W.manik })
      s.cincin = hmUI.createWidget(hmUI.widget.ARC, { ...CINCIN, start_angle: -90, end_angle: -90, color: W.hijau })
      imej(0, 0, 480, 480, 'tasbih.png')

      s.jumlah = teks(54, 32, 22, W.malap)
      s.arab = imej(101, 90, 278, 80, SET[s.k.set].langkah[s.k.langkah].imej)
      s.nombor = teks(166, 130, 116, W.putih)
      s.nama = teks(300, 38, 26, W.hijau)

      // Seluruh bahagian tengah boleh ditekan
      hmUI.createWidget(hmUI.widget.BUTTON, {
        x: px(90), y: px(76), w: px(300), h: px(270), text: '',
        normal_src: 'tekan0.png', press_src: 'tekan1.png',
        click_func: () => this.kira(),
      })
      ikon(36, 'reset', () => this.reset())
      ikon(380, 'senarai', () => push({ url: 'page/pilih' }))
      s.pil = hmUI.createWidget(hmUI.widget.BUTTON, {
        ...PIL, radius: px(28), text_size: px(24), color: W.putih, text: '',
        normal_color: W.kad, press_color: W.kadTekan,
        click_func: () => (this.state.undur ? this.batalReset() : push({ url: 'page/solat' })),
      })

      // Butang fizikal atas: kira tanpa melihat skrin
      onKey({
        callback: (key, event) => {
          if (key !== KEY_UP || event !== KEY_EVENT_CLICK) return false
          this.kira()
          return true
        },
      })

      this.lukisZikir()
      this.lukisPil()
      s.detik = setInterval(() => this.lukisPil(), 5000)
      this.segar()
    },

    onResume() {
      const s = this.state
      if (!s.pil) return
      s.k = bacaZikir()
      s.baris = bacaBaris()
      this.lukisZikir()
      this.lukisPil()
    },

    // Muat turun waktu solat di belakang tabir. Tanpa telefon, data lama terus dipakai.
    segar() {
      kemasKini(this, false).then(
        (baru) => {
          if (!baru || this.state.tamat) return
          this.state.baris = bacaBaris()
          this.lukisPil()
        },
        () => {},
      )
    },

    kira() {
      const { k, getar } = tekan(this.state.k)
      const g = this.state.getar
      g.stop()
      g.setMode(GETAR[getar])
      g.start()
      tambahJumlah()
      this.lupakanUndur()
      this.tetapkan(k)
    },

    // Reset terus berlaku, dan pil bawah menawarkan "Batal reset" selama 5 saat
    reset() {
      const s = this.state
      if (!s.k.kira && !s.k.langkah) return
      if (s.undur) clearTimeout(s.undur.masa)
      s.undur = { k: s.k, masa: setTimeout(() => this.lupakanUndur(), 5000) }
      this.tetapkan(pilihSet(s.k.set))
      this.lukisPil()
    },
    batalReset() {
      const { k } = this.state.undur
      this.lupakanUndur()
      this.tetapkan(k)
    },
    lupakanUndur() {
      const s = this.state
      if (!s.undur) return
      clearTimeout(s.undur.masa)
      s.undur = null
      this.lukisPil()
    },

    tetapkan(k) {
      this.state.k = k
      simpanZikir(k)
      this.lukisZikir()
    },

    lukisZikir() {
      const s = this.state
      const { langkah } = SET[s.k.set]
      const l = langkah[s.k.langkah]
      s.jumlah.setProperty(hmUI.prop.TEXT, 'Hari ini ' + bacaJumlah())
      s.nombor.setProperty(hmUI.prop.TEXT, String(s.k.kira))
      if (s.imej !== l.imej) {
        s.imej = l.imej
        s.arab.setProperty(hmUI.prop.SRC, l.imej)
      }
      s.nama.setProperty(hmUI.prop.MORE, {
        color: l.warna,
        text: s.k.selesai ? 'Selesai' : l.sasaran ? l.teks + '  /' + l.sasaran : l.teks,
      })
      s.cincin.setProperty(hmUI.prop.MORE, {
        ...CINCIN, start_angle: -90, end_angle: -90 + sudut(s.k.kira, l.sasaran), color: l.warna,
      })
    },

    // Waktu solat seterusnya. Bila tinggal sejam, tukar kepada kiraan detik.
    lukisPil() {
      const s = this.state
      const kini = Math.floor(Date.now() / 1000)
      const n = seterusnya(s.baris, kini, 1)[0]
      const text = s.undur
        ? 'Batal reset'
        : n
          ? n.nama + '  ' + (n.masa - kini <= 3600 ? baki(n.masa - kini) : jam(n.masa))
          : bacaZon()
            ? 'Kemas kini waktu'
            : 'Pilih zon solat'
      s.pil.setProperty(hmUI.prop.MORE, { ...PIL, text, color: s.undur ? W.emas : W.putih })
    },

    onDestroy() {
      const s = this.state
      s.tamat = true
      clearInterval(s.detik)
      if (s.undur) clearTimeout(s.undur.masa)
      if (s.getar) s.getar.stop()
      offKey()
    },
  }),
)
