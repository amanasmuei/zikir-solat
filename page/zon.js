import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { replace } from '@zos/router'
import { scrollTo } from '@zos/page'
import { ZON } from '../lib/zon'
import { simpanZon } from '../lib/simpan'
import { W } from '../lib/gaya'

Page({
  state: { widget: [] },

  build() {
    this.senarai('Pilih negeri', ZON.map(([negeri, zon]) => ({ teks: negeri, buat: () => this.pilihNegeri(negeri, zon) })))
  },

  pilihNegeri(negeri, zon) {
    this.senarai(
      negeri,
      zon
        .map(([kod, label]) => ({
          teks: label,
          buat: () => {
            simpanZon({ kod, label })
            replace({ url: 'page/solat' })
          },
        }))
        .concat([{ teks: 'Kembali', buat: () => this.build() }]),
    )
  },

  senarai(tajuk, item) {
    this.state.widget.forEach((w) => hmUI.deleteWidget(w))
    const pusat = { align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V }
    const widget = [
      hmUI.createWidget(hmUI.widget.TEXT, {
        x: px(90), y: px(44), w: px(300), h: px(44), text_size: px(28), color: W.hijau, text: tajuk, ...pusat,
      }),
    ]
    item.forEach((it, i) => {
      widget.push(
        hmUI.createWidget(hmUI.widget.BUTTON, {
          x: px(70), y: px(104 + i * 82), w: px(340), h: px(70), radius: px(35),
          text_size: px(26), color: W.putih, text: it.teks,
          normal_color: W.kelabu, press_color: W.kelabuTekan, click_func: it.buat,
        }),
      )
    })
    // Ruang kosong supaya butang terakhir boleh diskrol ke tengah skrin bulat
    widget.push(
      hmUI.createWidget(hmUI.widget.TEXT, {
        x: 0, y: px(104 + item.length * 82), w: px(480), h: px(120), text_size: px(20), color: W.malap, text: ' ', ...pusat,
      }),
    )
    this.state.widget = widget
    scrollTo({ y: 0 })
  },
})
