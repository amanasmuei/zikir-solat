import { px } from '@zos/utils'
import { W } from './gaya'
import { butang, muncul, teks } from './widget'

// Senarai baris menegak untuk skrin bulat. item = [{ teks, aktif, buat }]
export function senarai(tajuk, item) {
  const kepala = teks(90, 46, 300, 44, 28, W.malap, tajuk)
  muncul('tajuk', kepala, 46, { jarak: -10 })
  const baris = item.map((it, i) =>
    butang(50, 110 + i * 92, 380, 80, it.aktif ? 'baris_aktif.png' : 'baris0.png', 'baris1.png', it.buat, {
      text: it.teks, text_size: px(28), color: it.aktif ? W.hijau : W.putih,
    }),
  )
  // Ruang kosong supaya baris terakhir boleh diskrol ke tengah skrin
  const ruang = teks(0, 110 + item.length * 92, 480, 130, 20, W.malap, ' ')
  return [kepala, ruang].concat(baris)
}
