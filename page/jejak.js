import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { FARDU, bilangan, masukWaktu, sudah, togol } from '../lib/jejak'
import { bacaBaris, bacaJejak, bacaQada, simpanJejak, simpanQada } from '../lib/simpan'
import { barisHariIni, hari } from '../lib/waktu'
import { gerak, hentiSemua } from '../lib/gerak'
import { butang, imej, muncul, teks, telus } from '../lib/widget'
import { FON_NOMBOR, W } from '../lib/gaya'

const X = 240
const Y = 232
const JEJARI = 150
const QADA_Y = 524
const kini = () => Math.floor(Date.now() / 1000)

// Ayat pendek yang menggalakkan, bukan markah
const PESAN = ['Mulakan dengan satu', 'Alhamdulillah', 'Teruskan', 'Teruskan', 'Tinggal satu lagi', 'Lengkap, syukur']

Page({
  state: { semalam: false },

  build() {
    const s = this.state
    const b = barisHariIni(bacaBaris(), kini())
    // Sebelum Subuh, Isyak semalam yang lebih berkaitan
    s.semalam = !!b && kini() < b[0]

    hmUI.createWidget(hmUI.widget.ARC, {
      x: px(X - JEJARI - 1), y: px(Y - JEJARI - 1), w: px(2 * JEJARI + 2), h: px(2 * JEJARI + 2),
      start_angle: 0, end_angle: 360, color: 0x41535a, line_width: px(3),
    })
    imej(X - 160, Y - 160, 320, 320, 'cahaya_hijau.png', { alpha: 90 })
    s.manik = FARDU.map((nama, i) => {
      const a = ((-90 + 72 * i) * Math.PI) / 180
      const x = X + JEJARI * Math.cos(a) - 52
      const y = Y + JEJARI * Math.sin(a) - 52
      const gambar = imej(x, y, 104, 104, 'mutiara0.png')
      const label = teks(x, y, 104, 104, 21, W.putih, nama)
      butang(x, y, 104, 104, 'mutiara_kosong.png', 'mutiara_tekan.png', () => this.tanda(i))
      return { gambar, label, x, y }
    })
    s.tajuk = teks(X - 90, 180, 180, 42, 30, W.putih)
    s.pesan = teks(X - 95, 222, 190, 32, 20, W.hijau)
    s.tukar = teks(X - 90, 254, 180, 28, 18, W.malap)
    butang(X - 75, 176, 150, 110, 'tengah_kosong.png', 'tengah_tekan.png', () => {
      s.semalam = !s.semalam
      this.lukis()
      muncul('tajuk', s.tajuk, 180)
    })

    // Qada
    teks(90, 438, 300, 40, 28, W.emas, 'Qada')
    teks(50, 476, 380, 30, 20, W.malap, 'Tolak satu selepas diganti')
    s.kiraan = FARDU.map((nama, i) => {
      const y = QADA_Y + i * 92
      imej(50, y, 380, 80, 'baris0.png')
      teks(84, y, 140, 80, 27, W.putih, nama, { align_h: hmUI.align.LEFT })
      butang(226, y + 8, 64, 64, 'tolak0.png', 'tolak1.png', () => this.ubahQada(i, -1))
      butang(358, y + 8, 64, 64, 'tambah0.png', 'tambah1.png', () => this.ubahQada(i, 1))
      return teks(288, y, 72, 80, 32, W.putih, '', { font: FON_NOMBOR })
    })
    teks(50, QADA_Y + 470, 380, 30, 19, W.malap, 'Disimpan dalam jam sahaja')
    teks(0, QADA_Y + 500, 480, 110, 20, W.malap, ' ')

    this.lukis()
    muncul('tajuk', s.tajuk, 180, { tunda: 200 })
    s.manik.forEach((m, i) =>
      gerak('m' + i, {
        tunda: i * 70, tempoh: 320,
        ubah: (t) => {
          telus(m.gambar, 255 * t)
          telus(m.label, this.terang(i) * t)
        },
      }),
    )
  },

  hariPapar() {
    return hari(kini()) - (this.state.semalam ? 1 : 0)
  },
  boleh(i) {
    return this.state.semalam || masukWaktu(barisHariIni(bacaBaris(), kini()), i, kini())
  },
  terang(i) {
    return this.boleh(i) ? 255 : 110
  },

  tanda(i) {
    const s = this.state
    if (!this.boleh(i)) {
      s.pesan.setProperty(hmUI.prop.TEXT, 'Belum masuk waktu')
      muncul('pesan', s.pesan, 222, { jarak: 8, tempoh: 220 })
      return
    }
    simpanJejak(this.hariPapar(), togol(bacaJejak(this.hariPapar()), i))
    this.lukis()
    muncul('pesan', s.pesan, 222, { jarak: 8, tempoh: 260 })
    // Mutiara membesar sedikit kemudian kembali
    const { gambar, x, y } = s.manik[i]
    gerak('m' + i, {
      dari: 16, ke: 0, tempoh: 320,
      ubah: (v) => gambar.setProperty(hmUI.prop.MORE, { x: px(x - v / 2), y: px(y - v / 2), w: px(104 + v), h: px(104 + v) }),
    })
    telus(gambar, 255)
  },

  ubahQada(i, beza) {
    const q = bacaQada()
    const baru = Math.max(0, Math.min(9999, q[i] + beza))
    if (baru === q[i]) return
    q[i] = baru
    simpanQada(q)
    this.lukis()
  },

  lukis() {
    const s = this.state
    const mask = bacaJejak(this.hariPapar())
    s.manik.forEach(({ gambar, label }, i) => {
      const ya = sudah(mask, i)
      gambar.setProperty(hmUI.prop.SRC, ya ? 'mutiara1.png' : this.boleh(i) ? 'mutiara0.png' : 'mutiara2.png')
      label.setProperty(hmUI.prop.MORE, { color: ya ? 0x04241a : W.putih })
      telus(label, this.terang(i))
    })
    s.tajuk.setProperty(hmUI.prop.TEXT, s.semalam ? 'Semalam' : 'Hari ini')
    s.pesan.setProperty(hmUI.prop.TEXT, PESAN[bilangan(mask)])
    s.tukar.setProperty(hmUI.prop.TEXT, s.semalam ? 'Lihat hari ini' : 'Lihat semalam')
    bacaQada().forEach((n, i) => s.kiraan[i].setProperty(hmUI.prop.TEXT, String(n)))
  },

  onDestroy() {
    hentiSemua()
  },
})
