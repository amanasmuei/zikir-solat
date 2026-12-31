import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { push, replace } from '@zos/router'
import { BasePage } from '@zeppos/zml/base-page'
import { bacaBaris, bacaGetaran, bacaLaras, bacaZon, simpanGetaran } from '../lib/simpan'
import { NAMA, baki, barisPapar, jam, langit, seterusnya } from '../lib/waktu'
import { hijrahKini, tulisHijrah } from '../lib/hijrah'
import { kemasKini } from '../lib/muat'
import { jadualkan } from '../lib/penggera'
import { gerak, hentiSemua, lembut } from '../lib/gerak'
import { butang, imej, muncul, suis, teks, telus } from '../lib/widget'
import { W } from '../lib/gaya'

const Y0 = 168 // baris waktu pertama
const TINGGI = 44
const cakeraX = ({ bahagian }) => 60 + 270 * bahagian

Page(
  BasePage({
    state: { mesej: '' },

    build() {
      const s = this.state
      const { LEFT, RIGHT } = hmUI.align
      const zon = bacaZon()
      s.label = zon ? zon.label : 'Waktu solat'
      const l = langit(bacaBaris(), Math.floor(Date.now() / 1000))

      // Pemandangan ikut waktu: langit, matahari atau bulan, kemudian siluet masjid
      s.langit = l.nama
      s.latar = imej(0, 0, 480, 170, 'langit_' + l.nama + '.png')
      s.cakera = imej(cakeraX(l), 88, 90, 90, l.siang ? 'matahari.png' : 'bulan.png')
      imej(0, 0, 480, 170, 'masjid.png')
      // Menutup cakera yang masih di bawah ufuk semasa terbit
      hmUI.createWidget(hmUI.widget.FILL_RECT, { x: 0, y: px(168), w: px(480), h: px(90), radius: 0, color: 0x000000 })

      s.zon = teks(120, 22, 240, 30, 21, 0xe6efee, s.label)
      s.tajuk = teks(70, 50, 340, 44, 31, W.putih)

      s.sorotY = Y0
      s.sorot = hmUI.createWidget(hmUI.widget.FILL_RECT, { ...this.kotak(), color: W.kadAktif })
      s.waktu = NAMA.map((n, i) => {
        const y = Y0 + i * TINGGI
        return [
          teks(96, y, 130, TINGGI, 28, W.putih, n, { align_h: LEFT }),
          teks(214, y, 170, TINGGI, 28, W.putih, '', { align_h: RIGHT }),
        ]
      })

      // Tetapan di bawah, skrol untuk lihat
      imej(50, 458, 380, 80, 'baris0.png')
      teks(84, 458, 220, 80, 26, W.putih, 'Getaran', { align_h: LEFT })
      suis(320, 474, bacaGetaran(), (hidup) => {
        simpanGetaran(hidup)
        jadualkan()
      })
      const baris = (y, text, buat) =>
        butang(50, y, 380, 80, 'baris0.png', 'baris1.png', buat, { text, text_size: px(26), color: W.putih })
      baris(550, 'Puasa dan Hijrah', () => push({ url: 'page/puasa' }))
      baris(642, 'Jejak solat', () => push({ url: 'page/jejak' }))
      baris(734, zon ? 'Tukar zon' : 'Pilih zon', () => replace({ url: 'page/zon' }))
      if (zon) baris(826, 'Kemas kini', () => this.muat(true))
      teks(60, 914, 360, 100, 20, W.malap, zon ? zon.label + ' (JAKIM)' : 'Data: JAKIM')

      this.lukis()
      this.masuk()
      s.detik = setInterval(() => this.lukis(), 5000)
      if (zon) this.muat(false)
    },

    kotak() {
      return { x: px(76), y: px(this.state.sorotY), w: px(328), h: px(TINGGI), radius: px(22) }
    },

    // Matahari atau bulan terbit dan waktu muncul berturut-turut
    masuk() {
      const s = this.state
      gerak('cakera', {
        dari: 156, ke: 88, tempoh: 1100,
        ubah: (v) => s.cakera.setProperty(hmUI.prop.Y, px(v)),
      })
      muncul('zon', s.zon, 22, { jarak: -8 })
      muncul('tajuk', s.tajuk, 50, { tunda: 100 })
      s.waktu.forEach((baris, i) =>
        gerak('w' + i, { tunda: 120 + i * 60, tempoh: 300, ubah: (t) => baris.forEach((w) => telus(w, 255 * t)) }),
      )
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
      const s = this.state
      s.sibuk = false
      if (s.tamat) return
      this.beritahu(mesej)
      if (mesej) s.padam = setTimeout(() => this.beritahu(''), 4000)
    },
    beritahu(mesej) {
      const s = this.state
      clearTimeout(s.padam)
      const berubah = s.mesej !== mesej
      s.mesej = mesej
      this.lukis()
      if (berubah) muncul('tajuk', s.tajuk, 50, { tempoh: 260 })
    },

    lukis() {
      const s = this.state
      const baris = bacaBaris()
      const kini = Math.floor(Date.now() / 1000)
      const { waktu, esok } = barisPapar(baris, kini)
      const n = seterusnya(baris, kini, 1)[0]
      const aktif = waktu && n ? waktu.indexOf(n.masa) : -1

      const x = hijrahKini(baris, kini, bacaLaras(baris))
      s.zon.setProperty(
        hmUI.prop.TEXT,
        !x ? s.label : (esok ? 'Esok ' : x.malam ? 'Malam ' : '') + tulisHijrah(x),
      )
      s.tajuk.setProperty(
        hmUI.prop.TEXT,
        s.mesej || (n ? n.nama + ' ' + baki(n.masa - kini) : bacaZon() ? 'Perlu kemas kini' : 'Leret, pilih zon'),
      )
      const l = langit(baris, kini)
      if (l.nama !== s.langit) {
        s.langit = l.nama
        s.latar.setProperty(hmUI.prop.SRC, 'langit_' + l.nama + '.png')
        s.cakera.setProperty(hmUI.prop.SRC, l.siang ? 'matahari.png' : 'bulan.png')
      }
      s.cakera.setProperty(hmUI.prop.X, px(cakeraX(l)))
      this.sorotkan(aktif)

      s.waktu.forEach((w, i) => {
        const color = i === aktif ? W.hijau : waktu && waktu[i] <= kini ? W.lepas : W.putih
        w[0].setProperty(hmUI.prop.MORE, { color })
        w[1].setProperty(hmUI.prop.MORE, { color, text: waktu ? jam(waktu[i]) : '--' })
      })
    },

    // Sorotan meluncur ke solat seterusnya, atau hilang jika semua sudah berlalu
    sorotkan(aktif) {
      const s = this.state
      if (aktif === s.aktif) return
      s.aktif = aktif
      telus(s.sorot, aktif < 0 ? 0 : 255)
      if (aktif < 0) return
      gerak('sorot', {
        dari: s.sorotY, ke: Y0 + aktif * TINGGI, tempoh: 600, tunda: 150, lengkung: lembut,
        ubah: (v) => {
          s.sorotY = v
          s.sorot.setProperty(hmUI.prop.MORE, { ...this.kotak(), color: W.kadAktif })
        },
      })
    },

    onDestroy() {
      const s = this.state
      s.tamat = true
      hentiSemua()
      clearInterval(s.detik)
      clearTimeout(s.padam)
    },
  }),
)
