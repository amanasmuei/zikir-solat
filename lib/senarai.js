import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { W } from './gaya'

// Senarai kad menegak untuk skrin bulat. item = [{ teks, aktif, buat }]
export function senarai(tajuk, item) {
  const pusat = { align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V }
  const widget = [
    hmUI.createWidget(hmUI.widget.TEXT, {
      x: px(90), y: px(46), w: px(300), h: px(44), text_size: px(28), color: W.malap, text: tajuk, ...pusat,
    }),
  ]
  item.forEach((it, i) => {
    widget.push(
      hmUI.createWidget(hmUI.widget.BUTTON, {
        x: px(50), y: px(110 + i * 90), w: px(380), h: px(78), radius: px(39),
        text_size: px(28), color: it.aktif ? W.hijau : W.putih, text: it.teks,
        normal_color: it.aktif ? W.kadAktif : W.kad, press_color: W.kadTekan, click_func: it.buat,
      }),
    )
  })
  // Ruang kosong supaya kad terakhir boleh diskrol ke tengah skrin
  widget.push(
    hmUI.createWidget(hmUI.widget.TEXT, {
      x: 0, y: px(110 + item.length * 90), w: px(480), h: px(130), text_size: px(20), color: W.malap, text: ' ', ...pusat,
    }),
  )
  return widget
}
