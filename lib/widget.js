import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { FON } from './gaya'
import { gerak } from './gerak'

// Pembantu widget. Semua ukuran dalam skala 480.
export const imej = (x, y, w, h, src, lain) =>
  hmUI.createWidget(hmUI.widget.IMG, { x: px(x), y: px(y), w: px(w), h: px(h), src, auto_scale: true, ...lain })

export const teks = (x, y, w, h, saiz, color, text = '', lain) =>
  hmUI.createWidget(hmUI.widget.TEXT, {
    x: px(x), y: px(y), w: px(w), h: px(h), text_size: px(saiz), color, text, font: FON,
    align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V, ...lain,
  })

export const butang = (x, y, w, h, biasa, tekan, click_func, lain) =>
  hmUI.createWidget(hmUI.widget.BUTTON, {
    x: px(x), y: px(y), w: px(w), h: px(h), text: '', font: FON,
    normal_src: biasa, press_src: tekan, click_func, ...lain,
  })

export const suis = (x, y, checked, ubah) =>
  hmUI.createWidget(hmUI.widget.SLIDE_SWITCH, {
    x: px(x), y: px(y), w: px(84), h: px(48),
    select_bg: 'suis1.png', un_select_bg: 'suis0.png', slide_src: 'suis_tombol.png',
    slide_select_x: px(41), slide_un_select_x: px(5), slide_y: px(5),
    checked, checked_change_func: (_, hidup) => ubah(hidup),
  })

export const telus = (w, v) => w.setProperty(hmUI.prop.ALPHA, Math.round(v))

// Muncul sambil naik ke kedudukan asal. Widget dicipta pada keadaan akhir,
// jadi ia tetap betul walaupun animasi terganggu.
export function muncul(nama, w, y, { tunda = 0, jarak = 16, tempoh = 360 } = {}) {
  gerak(nama, {
    tempoh,
    tunda,
    ubah: (t) => {
      w.setProperty(hmUI.prop.Y, px(y + jarak * (1 - t)))
      telus(w, 255 * t)
    },
  })
}
