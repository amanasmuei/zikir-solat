import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { push } from '@zos/router'
import { setPageBrightTime } from '@zos/display'
import { Vibrator, VIBRATOR_SCENE_SHORT_MIDDLE, VIBRATOR_SCENE_DURATION, VIBRATOR_SCENE_STRONG_REMINDER } from '@zos/sensor'
import { BasePage } from '@zeppos/zml/base-page'
import { SET, tekan, tukarSet, semula } from '../lib/zikir'
import { bacaBaris, bacaZikir, bacaZon, simpanZikir } from '../lib/simpan'
import { baki, jam, seterusnya } from '../lib/waktu'
import { kemasKini } from '../lib/muat'
import { W } from '../lib/gaya'

const GETAR = {
  biasa: VIBRATOR_SCENE_SHORT_MIDDLE,
  penuh: VIBRATOR_SCENE_DURATION,
  tamat: VIBRATOR_SCENE_STRONG_REMINDER,
}
const CINCIN = { x: px(8), y: px(8), w: px(464), h: px(464), line_width: px(10) }

const teks = (y, h, text_size, color, x = 60) =>
  hmUI.createWidget(hmUI.widget.TEXT, {
    x: px(x), y: px(y), w: px(480 - 2 * x), h: px(h),
    text_size: px(text_size), color, text: '',
    align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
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

      hmUI.createWidget(hmUI.widget.ARC, { ...CINCIN, start_angle: 0, end_angle: 360, color: W.kelabu })
      s.cincin = hmUI.createWidget(hmUI.widget.ARC, { ...CINCIN, start_angle: -90, end_angle: -90, color: W.hijau })
      s.solat = teks(36, 38, 28, W.putih, 100)
      s.baki = teks(72, 32, 22, W.malap, 80)
      s.nama = teks(322, 40, 30, W.hijau)
      s.info = teks(360, 32, 22, W.malap)

      s.gayaKira = {
        x: px(135), y: px(110), w: px(210), h: px(210), radius: px(105),
        text_size: px(84), color: W.putih,
        normal_color: W.hijauGelap, press_color: W.hijauTekan,
        click_func: () => this.kira(),
      }
      s.butang = hmUI.createWidget(hmUI.widget.BUTTON, { ...s.gayaKira, text: '0' })

      s.gayaSemula = {
        x: px(32), y: px(180), w: px(88), h: px(70), radius: px(35),
        text_size: px(22), color: W.putih,
        click_func: () => this.mintaSemula(),
      }
      s.semula = hmUI.createWidget(hmUI.widget.BUTTON, {
        ...s.gayaSemula, text: 'Reset', normal_color: W.kelabu, press_color: W.kelabuTekan,
      })
      hmUI.createWidget(hmUI.widget.BUTTON, {
        x: px(360), y: px(180), w: px(88), h: px(70), radius: px(35),
        text_size: px(22), color: W.putih, text: 'Tukar',
        normal_color: W.kelabu, press_color: W.kelabuTekan,
        click_func: () => this.tetapkan(tukarSet(this.state.k)),
      })
      hmUI.createWidget(hmUI.widget.BUTTON, {
        x: px(150), y: px(398), w: px(180), h: px(52), radius: px(26),
        text_size: px(24), color: W.putih, text: 'Waktu solat',
        normal_color: W.kelabu, press_color: W.kelabuTekan,
        click_func: () => push({ url: 'page/solat' }),
      })

      this.lukisZikir()
      this.lukisSolat()
      s.detik = setInterval(() => this.lukisSolat(), 5000)
      this.segar()
    },

    onResume() {
      if (!this.state.butang) return
      this.state.baris = bacaBaris()
      this.lukisSolat()
    },

    // Muat turun waktu solat di belakang tabir. Tanpa telefon, data lama terus dipakai.
    segar() {
      kemasKini(this, false).then(
        (baru) => {
          if (!baru || this.state.tamat) return
          this.state.baris = bacaBaris()
          this.lukisSolat()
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
      this.tetapkan(k)
    },

    // Dua kali tekan untuk reset, supaya kiraan tidak hilang tanpa sengaja
    mintaSemula() {
      const s = this.state
      if (s.pasti) {
        this.batalSemula()
        this.tetapkan(semula(s.k))
        return
      }
      s.pasti = setTimeout(() => this.batalSemula(), 3000)
      s.semula.setProperty(hmUI.prop.MORE, {
        ...s.gayaSemula, text: 'Pasti?', normal_color: W.merah, press_color: W.merah,
      })
    },
    batalSemula() {
      const s = this.state
      clearTimeout(s.pasti)
      s.pasti = null
      s.semula.setProperty(hmUI.prop.MORE, {
        ...s.gayaSemula, text: 'Reset', normal_color: W.kelabu, press_color: W.kelabuTekan,
      })
    },

    tetapkan(k) {
      this.state.k = k
      simpanZikir(k)
      this.lukisZikir()
    },

    lukisZikir() {
      const s = this.state
      const set = SET[s.k.set]
      const l = set.langkah[s.k.langkah]
      s.butang.setProperty(hmUI.prop.MORE, { ...s.gayaKira, text: String(s.k.kira) })
      s.nama.setProperty(hmUI.prop.TEXT, l.teks)
      s.info.setProperty(
        hmUI.prop.TEXT,
        s.k.selesai
          ? 'Selesai. Tekan untuk ulang'
          : !l.sasaran
            ? 'Tanpa had'
            : 'Sasaran ' + l.sasaran + (set.langkah.length > 1 ? '  (' + (s.k.langkah + 1) + '/' + set.langkah.length + ')' : ''),
      )
      const sudut = l.sasaran ? Math.round((360 * s.k.kira) / l.sasaran) : 0
      s.cincin.setProperty(hmUI.prop.MORE, { ...CINCIN, start_angle: -90, end_angle: -90 + sudut, color: W.hijau })
    },

    lukisSolat() {
      const s = this.state
      const kini = Math.floor(Date.now() / 1000)
      const n = seterusnya(s.baris, kini, 1)[0]
      s.solat.setProperty(hmUI.prop.TEXT, n ? n.nama + ' ' + jam(n.masa) : 'Waktu solat')
      s.baki.setProperty(hmUI.prop.TEXT, n ? baki(n.masa - kini) : bacaZon() ? 'Perlu kemas kini' : 'Pilih zon di bawah')
    },

    onDestroy() {
      const s = this.state
      s.tamat = true
      clearInterval(s.detik)
      if (s.pasti) clearTimeout(s.pasti)
      if (s.getar) s.getar.stop()
    },
  }),
)
