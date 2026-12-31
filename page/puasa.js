import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { bacaBaris, bacaLaras, bacaPuasa, bacaSahur, simpanLaras, simpanPuasa, simpanSahur } from '../lib/simpan'
import { akanDatang, barisPuasa, berpuasa, haramPuasa, hijrah, hijrahKini, BULAN, namaHari, nota, statusPuasa, tulisHijrah } from '../lib/hijrah'
import { barisHariIni, hari, jam } from '../lib/waktu'
import { jadualkan } from '../lib/penggera'
import { gerak, hentiSemua, lembut } from '../lib/gerak'
import { butang, imej, muncul, suis, teks } from '../lib/widget'
import { FON_NOMBOR, W } from '../lib/gaya'

const CINCIN = { x: px(16), y: px(16), w: px(448), h: px(448), line_width: px(14) }
const LARAS = { '0': 'ikut takwim', '-1': 'lewat 1 hari', '1': 'awal 1 hari' }
const tempoh = (saat) => {
  const m = Math.max(0, Math.ceil(saat / 60))
  return Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60)
}

Page({
  state: { sudut: 0 },

  build() {
    const s = this.state
    const kiri = { align_h: hmUI.align.LEFT }
    s.baris = bacaBaris()

    // Cincin: perjalanan puasa dari Subuh ke Maghrib
    hmUI.createWidget(hmUI.widget.ARC, { ...CINCIN, start_angle: 0, end_angle: 360, color: 0x16211f })
    s.cincin = hmUI.createWidget(hmUI.widget.ARC, { ...CINCIN, start_angle: -90, end_angle: -90, color: W.emas })
    imej(80, 80, 320, 320, 'cahaya_emas.png', { alpha: 110 })
    s.atas = teks(90, 92, 300, 36, 24, W.malap)
    s.besar = teks(70, 134, 340, 124, 112, W.putih, '', { font: FON_NOMBOR })
    s.doa = imej(70, 130, 340, 140, 'p_berbuka.png', { alpha: 0 })
    s.tengah = teks(80, 266, 320, 42, 30, W.emas)
    s.bawah = teks(90, 312, 300, 36, 24, W.putih)
    s.nota = teks(100, 354, 280, 34, 22, W.hijau)

    // Tetapan
    imej(50, 490, 380, 80, 'baris0.png')
    s.labelPuasa = teks(84, 490, 226, 80, 26, W.putih, '', kiri)
    s.suisKini = this.puasaKini()
    s.suis = suis(320, 506, s.suisKini, (hidup) => this.pilihPuasa(hidup))
    imej(50, 582, 380, 80, 'baris0.png')
    teks(84, 582, 226, 80, 26, W.putih, 'Kejut sahur', kiri)
    suis(320, 598, bacaSahur(), (hidup) => {
      simpanSahur(hidup)
      jadualkan()
    })

    // Doa berbuka
    teks(90, 684, 300, 36, 24, W.emas, 'Doa berbuka')
    imej(70, 714, 340, 140, 'p_berbuka.png')
    ;['Telah hilang dahaga, telah basah', 'urat-urat, dan pahala ditetapkan,', 'insya-Allah.'].forEach((t, i) =>
      teks(50, 854 + i * 32, 380, 32, 22, W.putih, t),
    )
    teks(90, 954, 300, 30, 19, W.malap, 'Riwayat Abu Dawud 2357')

    // Hari penting
    teks(90, 1010, 300, 36, 24, W.emas, 'Akan datang')
    s.acara = [0, 1, 2].map((i) => [
      teks(64, 1052 + i * 46, 230, 46, 25, W.putih, '', kiri),
      teks(296, 1052 + i * 46, 120, 46, 23, W.malap, '', { align_h: hmUI.align.RIGHT }),
    ])
    s.laras = butang(50, 1212, 380, 80, 'baris0.png', 'baris1.png', () => this.tukarLaras(), {
      text_size: px(24), color: W.putih,
    })
    teks(50, 1300, 380, 30, 19, W.malap, 'Tukar jika pengisytiharan berbeza')
    teks(0, 1330, 480, 110, 20, W.malap, ' ')

    this.lukis()
    this.masuk()
    s.detik = setInterval(() => this.lukis(), 5000)
  },

  kini: () => Math.floor(Date.now() / 1000),
  puasaKini() {
    const { baris } = this.state
    return berpuasa(barisPuasa(baris, this.kini()), bacaPuasa(), bacaLaras(baris))
  },
  pilihPuasa(hidup) {
    const s = this.state
    s.suisKini = hidup
    const b = barisPuasa(s.baris, this.kini())
    if (!b || hidup === this.puasaKini()) return
    simpanPuasa(hari(b[2]), hidup)
    jadualkan()
    this.lukis()
    this.masuk()
  },
  // 0, lewat sehari, awal sehari
  tukarLaras() {
    const { baris } = this.state
    const n = bacaLaras(baris)
    simpanLaras(baris, n === 0 ? -1 : n === -1 ? 1 : 0)
    jadualkan()
    this.lukis()
    this.masuk()
  },

  lukis() {
    const s = this.state
    const T = hmUI.prop.TEXT
    const kini = this.kini()
    const laras = bacaLaras(s.baris)
    const ini = barisHariIni(s.baris, kini)
    const x = hijrahKini(s.baris, kini, laras)
    const st = statusPuasa(s.baris, kini, bacaPuasa(), laras)
    const rujuk = barisPuasa(s.baris, kini)
    const esok = !!rujuk && rujuk !== ini
    const berbuka = !!st && st.fasa === 'berbuka'

    s.doa.setProperty(hmUI.prop.ALPHA, berbuka ? 255 : 0)
    if (!x) {
      // Belum pilih zon, atau data belum dimuat turun
      s.besar.setProperty(T, '')
      s.atas.setProperty(T, 'Puasa dan Hijrah')
      s.tengah.setProperty(T, 'Tiada data lagi')
      s.bawah.setProperty(T, 'Buka Waktu solat dahulu')
      s.nota.setProperty(T, '')
    } else if (berbuka) {
      s.besar.setProperty(T, '')
      s.atas.setProperty(T, tulisHijrah(hijrah(ini, laras)))
      s.tengah.setProperty(T, 'Selamat berbuka')
      s.bawah.setProperty(T, 'Alhamdulillah')
      s.nota.setProperty(T, nota(ini, laras))
    } else if (st) {
      s.besar.setProperty(T, tempoh(st.ke - kini))
      s.atas.setProperty(T, (x.malam ? 'Malam ' : '') + tulisHijrah(x))
      s.tengah.setProperty(T, st.nama + ' ' + jam(st.ke))
      s.bawah.setProperty(T, 'jam : minit lagi')
      s.nota.setProperty(T, nota(rujuk, laras))
    } else {
      // Tidak berpuasa: tunjuk tarikh Hijrah
      s.besar.setProperty(T, String(x.h))
      s.atas.setProperty(T, x.malam ? 'Malam' : namaHari(kini))
      s.tengah.setProperty(T, BULAN[x.b - 1] + ' ' + x.t)
      s.bawah.setProperty(T, haramPuasa(x) ? 'Haram berpuasa' : esok ? 'Esok ' + namaHari(kini + 86400) : 'Semoga diberkati')
      s.nota.setProperty(T, nota(rujuk, laras))
    }

    s.sasaran = !st ? 0 : berbuka ? 360 : 360 * Math.min(1, Math.max(0, (kini - st.mula) / (st.ke - st.mula)))
    if (!s.bergerak) this.lukisCincin(s.sasaran)
    s.labelPuasa.setProperty(T, esok ? 'Puasa esok' : 'Puasa hari ini')
    // Suis berubah sendiri apabila hari bertukar, contohnya selepas Maghrib
    const puasa = this.puasaKini()
    if (puasa !== s.suisKini) {
      s.suisKini = puasa
      s.suis.setProperty(hmUI.prop.CHECKED, puasa)
    }

    const acara = akanDatang(s.baris, kini, laras, 3)
    s.acara.forEach(([nama, bila], i) => {
      const a = acara[i]
      nama.setProperty(T, a ? a.nama : '')
      bila.setProperty(T, a ? (a.beza === 1 ? 'esok' : a.beza + ' hari') : '')
    })
    s.laras.setProperty(hmUI.prop.MORE, {
      x: px(50), y: px(1212), w: px(380), h: px(80), text: 'Tarikh: ' + LARAS[laras], color: laras ? W.emas : W.putih,
    })
  },

  lukisCincin(v) {
    this.state.sudut = v
    this.state.cincin.setProperty(hmUI.prop.MORE, { ...CINCIN, start_angle: -90, end_angle: -90 + v, color: W.emas })
  },

  masuk() {
    const s = this.state
    s.bergerak = true
    gerak('cincin', {
      dari: s.sudut, ke: s.sasaran, tempoh: 1000, lengkung: lembut,
      ubah: (v) => this.lukisCincin(v),
      siap: () => (s.bergerak = false),
    })
    muncul('atas', s.atas, 92, { jarak: -10 })
    muncul('besar', s.besar, 134, { tunda: 120, jarak: 22 })
    muncul('tengah', s.tengah, 266, { tunda: 220 })
    muncul('bawah', s.bawah, 312, { tunda: 300 })
    muncul('nota', s.nota, 354, { tunda: 380 })
  },

  onDestroy() {
    hentiSemua()
    clearInterval(this.state.detik)
  },
})
