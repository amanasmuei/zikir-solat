import * as hmUI from '@zos/ui'
import { replace } from '@zos/router'
import { scrollTo } from '@zos/page'
import { ZON } from '../lib/zon'
import { bacaZon, simpanZon } from '../lib/simpan'
import { hentiSemua } from '../lib/gerak'
import { senarai } from '../lib/senarai'

Page({
  state: { widget: [] },

  build() {
    this.papar('Pilih negeri', ZON.map(([negeri, zon]) => ({
      teks: negeri,
      aktif: zon.some(([kod]) => kod === this.kini()),
      buat: () => this.pilihNegeri(negeri, zon),
    })))
  },

  kini() {
    const z = bacaZon()
    return z ? z.kod : ''
  },

  pilihNegeri(negeri, zon) {
    const item = zon.map(([kod, label]) => ({
      teks: label,
      aktif: kod === this.kini(),
      buat: () => {
        simpanZon({ kod, label })
        replace({ url: 'page/solat' })
      },
    }))
    this.papar(negeri, item.concat([{ teks: 'Kembali', buat: () => this.build() }]))
  },

  papar(tajuk, item) {
    hentiSemua() // gerakan lama merujuk widget yang akan dipadam
    this.state.widget.forEach((w) => hmUI.deleteWidget(w))
    this.state.widget = senarai(tajuk, item)
    scrollTo({ y: 0 })
  },

  onDestroy() {
    hentiSemua()
  },
})
