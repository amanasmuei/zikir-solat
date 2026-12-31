import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { push } from '@zos/router'
import { setPageBrightTime } from '@zos/display'
import { onKey, offKey, KEY_UP, KEY_EVENT_CLICK } from '@zos/interaction'
import { Vibrator, VIBRATOR_SCENE_SHORT_MIDDLE, VIBRATOR_SCENE_DURATION, VIBRATOR_SCENE_STRONG_REMINDER } from '@zos/sensor'
import { BasePage } from '@zeppos/zml/base-page'
import { SET, manik, pilihSet, sudut, tekan } from '../lib/zikir'
import { bacaBaris, bacaJumlah, bacaJejak, bacaLaras, bacaNiat, bacaPuasa, bacaZikir, bacaZon, simpanJejak, simpanZikir, tambahJumlah } from '../lib/simpan'
import { NIAT } from '../lib/niat'
import { FARDU, solatSemasa, sudah, togol } from '../lib/jejak'
import { baki, barisHariIni, hari, jam, seterusnya } from '../lib/waktu'
import { statusPuasa } from '../lib/hijrah'
import { kemasKini } from '../lib/muat'
import { gerak, hentiSemua, lembut, rata } from '../lib/gerak'
import { butang, imej, muncul, teks, telus } from '../lib/widget'
import { FON_NOMBOR, W } from '../lib/gaya'

const GETAR = {
  biasa: VIBRATOR_SCENE_SHORT_MIDDLE,
  penuh: VIBRATOR_SCENE_DURATION,
  tamat: VIBRATOR_SCENE_STRONG_REMINDER,
}
// Lebih tebal daripada manik; topeng tasbih.png menutup lebihannya
const CINCIN = { x: px(4), y: px(4), w: px(472), h: px(472), line_width: px(56) }
const PIL_Y = 352
const NOMBOR_Y = 164
// Zikir panjang: teks Arab lebih besar, nombor lebih kecil
const BIASA = { arab: [101, 86, 278, 80], nombor: [NOMBOR_Y, 130, 124] }
const PANJANG = { arab: [80, 84, 320, 140], nombor: [222, 82, 72] }
const CAHAYA = 120 // ketelusan cahaya tengah semasa diam
const SATU_MANIK = 360 / 33

Page(
  BasePage({
    state: {},

    build() {
      const s = this.state
      s.k = bacaZikir()
      s.baris = bacaBaris()
      s.getar = new Vibrator()
      s.sudut = 0
      s.pilY = PIL_Y
      setPageBrightTime({ brightTime: 60000 })
      const l = this.paparan()

      // Cincin warna di bawah, kemudian topeng dengan 33 lubang manik
      hmUI.createWidget(hmUI.widget.ARC, { ...CINCIN, start_angle: 0, end_angle: 360, color: W.manik })
      s.cincin = hmUI.createWidget(hmUI.widget.ARC, { ...CINCIN, start_angle: -90, end_angle: -90, color: l.warna })
      imej(0, 0, 480, 480, 'tasbih.png')

      s.cahaya = imej(80, 70, 320, 320, l.cahaya, { alpha: CAHAYA })
      s.riak = imej(160, 150, 160, 160, 'riak.png', { alpha: 0 })
      s.kilau = imej(204, 0, 72, 72, 'kilau.png', { alpha: 0 })

      s.jumlah = teks(110, 50, 260, 32, 22, W.malap)
      s.susun = l.panjang ? PANJANG : BIASA
      s.arab = imej(...s.susun.arab, l.imej)
      s.nombor = teks(110, s.susun.nombor[0], 260, s.susun.nombor[1], s.susun.nombor[2], W.putih, '', { font: FON_NOMBOR })
      s.nama = teks(100, 302, 280, 38, 26, l.warna)

      // Seluruh bahagian tengah boleh ditekan
      butang(90, 76, 300, 270, 'kosong.png', 'tekan.png', () => this.kira())
      butang(38, 208, 64, 64, 'reset0.png', 'reset1.png', () => this.reset())
      butang(378, 208, 64, 64, 'senarai0.png', 'senarai1.png', () => push({ url: 'page/pilih' }))
      s.pil = butang(125, PIL_Y, 230, 58, 'pil0.png', 'pil1.png', () => this.tekanPil(), {
        text_size: px(24), color: W.putih,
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
      this.masuk()
      s.detik = setInterval(() => this.lukisPil(), 5000)
      this.segar()
    },

    onResume() {
      const s = this.state
      if (!s.pil) return
      const dulu = s.k.set
      s.k = bacaZikir()
      s.baris = bacaBaris()
      if (s.k.set !== dulu) {
        this.buangUndur()
        this.buangTawaran()
      }
      this.lukisZikir()
      this.lukisPil()
      if (s.k.set !== dulu) this.masuk()
    },

    zikirKini() {
      const { k } = this.state
      return SET[k.set].langkah[k.langkah]
    },
    // Apa yang ditunjuk: zikir semasa, atau doa untuk orang tersayang apabila set tamat
    paparan() {
      const l = this.zikirKini()
      const { doa } = NIAT[bacaNiat()]
      return this.state.k.selesai && doa ? { ...l, imej: doa, panjang: true } : l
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

    // --- Tindakan ---

    kira() {
      const s = this.state
      const dulu = s.k
      const { k, getar } = tekan(dulu)
      s.getar.stop()
      s.getar.setMode(GETAR[getar])
      s.getar.start()
      tambahJumlah()
      this.buangUndur()
      this.buangTawaran()
      const imejDulu = s.imej
      this.tetapkan(k)

      const zikirBaru = k.langkah !== dulu.langkah
      const { sasaran } = this.zikirKini()
      if (zikirBaru || dulu.selesai) s.sudut = 0
      this.putarCincin(220)
      this.lompatNombor()
      this.denyutCahaya()
      if (s.imej !== imejDulu) muncul('arab', s.arab, s.susun.arab[1])
      if (zikirBaru || manik(k.kira, sasaran) !== manik(dulu.kira, sasaran)) this.kilauManik()
      if (getar !== 'biasa') this.riak()
      if (getar === 'tamat') {
        this.raikan()
        if (k.set === 0) this.tawarTanda()
      }
    },

    // Selepas zikir lepas solat, pil bawah menawarkan untuk menanda solat semasa
    tawarTanda() {
      const s = this.state
      const kini = Math.floor(Date.now() / 1000)
      const t = solatSemasa(barisHariIni(s.baris, kini), kini, hari(kini))
      if (!t || sudah(bacaJejak(t.hari), t.i)) return
      s.tawaran = { ...t, masa: setTimeout(() => this.buangTawaran(), 12000) }
      this.naikPil()
    },
    terimaTawaran() {
      const s = this.state
      const { i, hari: h, masa } = s.tawaran
      const mask = bacaJejak(h)
      if (!sudah(mask, i)) simpanJejak(h, togol(mask, i))
      clearTimeout(masa)
      s.tawaran = { i, siap: true, masa: setTimeout(() => this.buangTawaran(), 2500) }
      this.naikPil()
    },
    buangTawaran() {
      const s = this.state
      if (!s.tawaran) return
      clearTimeout(s.tawaran.masa)
      s.tawaran = null
      this.lukisPil()
    },

    tekanPil() {
      const s = this.state
      if (s.tawaran) {
        if (!s.tawaran.siap) this.terimaTawaran()
        return
      }
      if (!s.undur) {
        push({ url: s.pilPuasa ? 'page/puasa' : 'page/solat' })
        return
      }
      const { k } = s.undur
      this.buangUndur()
      this.tetapkan(k)
      this.putarCincin(500)
      this.lompatNombor()
    },

    // Reset terus berlaku, dan pil bawah menawarkan "Batal reset" selama 5 saat
    reset() {
      const s = this.state
      if (!s.k.kira && !s.k.langkah) return
      this.buangTawaran()
      if (s.undur) clearTimeout(s.undur.masa)
      s.undur = { k: s.k, masa: setTimeout(() => this.buangUndur(), 5000) }
      this.tetapkan(pilihSet(s.k.set))
      this.putarCincin(500)
      this.lompatNombor()
      this.naikPil()
    },
    buangUndur() {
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

    // --- Lukisan ---

    lukisZikir() {
      const s = this.state
      const l = this.paparan()
      const niat = NIAT[bacaNiat()]
      s.jumlah.setProperty(hmUI.prop.TEXT, niat.doa ? 'Untuk ' + niat.teks.toLowerCase() : 'Hari ini ' + bacaJumlah())
      s.nombor.setProperty(hmUI.prop.TEXT, String(s.k.kira))
      if (s.imej !== l.imej) {
        s.imej = l.imej
        s.susun = l.panjang ? PANJANG : BIASA
        const [x, y, w, h] = s.susun.arab
        const [ny, nh, saiz] = s.susun.nombor
        s.arab.setProperty(hmUI.prop.MORE, { x: px(x), y: px(y), w: px(w), h: px(h), src: l.imej })
        s.nombor.setProperty(hmUI.prop.MORE, { y: px(ny), h: px(nh), text_size: px(saiz) })
        s.cahaya.setProperty(hmUI.prop.SRC, l.cahaya)
      }
      s.nama.setProperty(hmUI.prop.MORE, {
        color: l.warna,
        text: s.k.selesai ? (niat.doa ? 'Doa untuk mereka' : 'Selesai') : l.sasaran ? l.teks + '  /' + l.sasaran : l.teks,
      })
    },

    lukisCincin(v) {
      this.state.sudut = v
      this.state.cincin.setProperty(hmUI.prop.MORE, {
        ...CINCIN, start_angle: -90, end_angle: -90 + v, color: this.zikirKini().warna,
      })
    },

    // Waktu solat seterusnya. Bila tinggal sejam, tukar kepada masa yang tinggal.
    lukisPil() {
      const s = this.state
      const kini = Math.floor(Date.now() / 1000)
      let n = seterusnya(s.baris, kini, 1)[0]
      // Semasa berpuasa, Maghrib menjadi Berbuka dan imsak ditunjuk sebelum Subuh
      const st = n && statusPuasa(s.baris, kini, bacaPuasa(), bacaLaras(s.baris))
      s.pilPuasa = !!st && ((st.fasa === 'puasa' && n.nama === 'Maghrib') || (st.fasa === 'sahur' && n.nama === 'Subuh'))
      if (s.pilPuasa) n = { nama: st.nama, masa: st.ke }
      let text = bacaZon() ? 'Kemas kini waktu' : 'Pilih zon solat'
      let color = W.putih
      if (s.undur) {
        text = 'Batal reset'
        color = W.emas
      } else if (s.tawaran) {
        const nama = FARDU[s.tawaran.i]
        text = s.tawaran.siap ? nama + ' ditanda' : 'Tanda ' + nama + '?'
        color = W.hijau
      } else if (n) {
        text = n.nama + '  ' + (n.masa - kini <= 3600 ? baki(n.masa - kini) : jam(n.masa))
      }
      s.pil.setProperty(hmUI.prop.MORE, {
        x: px(125), y: px(s.pilY), w: px(230), h: px(58), text, color,
      })
    },

    // --- Animasi ---

    // Pembukaan: manik terisi, kemudian kandungan muncul satu demi satu
    masuk() {
      const s = this.state
      s.sudut = 0
      this.putarCincin(800)
      this.denyutCahaya()
      muncul('jumlah', s.jumlah, 50, { tunda: 80, jarak: -10 })
      muncul('arab', s.arab, s.susun.arab[1], { tunda: 140 })
      muncul('nombor', s.nombor, s.susun.nombor[0], { tunda: 200, jarak: 22 })
      muncul('nama', s.nama, 302, { tunda: 280 })
      this.naikPil()
    },
    naikPil() {
      gerak('pil', {
        dari: PIL_Y + 26, ke: PIL_Y, tempoh: 420,
        ubah: (v) => {
          this.state.pilY = v
          this.lukisPil()
        },
      })
    },
    putarCincin(tempoh) {
      const s = this.state
      gerak('cincin', {
        dari: s.sudut, ke: sudut(s.k.kira, this.zikirKini().sasaran), tempoh, lengkung: lembut,
        ubah: (v) => this.lukisCincin(v),
      })
    },
    lompatNombor() {
      const { nombor, susun } = this.state
      gerak('nombor', {
        tempoh: 180,
        ubah: (t) => {
          nombor.setProperty(hmUI.prop.Y, px(susun.nombor[0] + 14 * (1 - t)))
          telus(nombor, 110 + 145 * t)
        },
      })
    },
    denyutCahaya() {
      gerak('cahaya', { dari: 255, ke: CAHAYA, tempoh: 450, ubah: (v) => telus(this.state.cahaya, v) })
    },
    letakKilau(darjah) {
      const a = (darjah * Math.PI) / 180
      const { kilau } = this.state
      kilau.setProperty(hmUI.prop.X, px(204 + 222 * Math.cos(a)))
      kilau.setProperty(hmUI.prop.Y, px(204 + 222 * Math.sin(a)))
    },
    // Cahaya kecil pada manik yang baru dikira
    kilauManik() {
      const s = this.state
      this.letakKilau(-90 + sudut(s.k.kira, this.zikirKini().sasaran) - SATU_MANIK / 2)
      gerak('kilau', { dari: 255, ke: 0, tempoh: 520, ubah: (v) => telus(s.kilau, v) })
    },
    // Gelombang apabila sasaran dicapai
    riak() {
      const { riak } = this.state
      gerak('riak', {
        tempoh: 650,
        ubah: (t) => {
          const d = 150 + 230 * t
          riak.setProperty(hmUI.prop.MORE, { x: px(240 - d / 2), y: px(230 - d / 2), w: px(d), h: px(d) })
          telus(riak, 150 * (1 - t))
        },
      })
    },
    // Set selesai: kilauan mengelilingi tasbih sekali
    raikan() {
      const s = this.state
      telus(s.kilau, 255)
      gerak('kilau', {
        dari: -90, ke: 270, tempoh: 1200, lengkung: rata,
        ubah: (v) => this.letakKilau(v),
        siap: () => telus(s.kilau, 0),
      })
      muncul('nama', s.nama, 302)
    },

    onDestroy() {
      const s = this.state
      s.tamat = true
      hentiSemua()
      clearInterval(s.detik)
      if (s.undur) clearTimeout(s.undur.masa)
      if (s.tawaran) clearTimeout(s.tawaran.masa)
      if (s.getar) s.getar.stop()
      offKey()
    },
  }),
)
