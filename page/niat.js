import { back } from '@zos/router'
import { NIAT } from '../lib/niat'
import { bacaNiat, simpanNiat } from '../lib/simpan'
import { hentiSemua } from '../lib/gerak'
import { senarai } from '../lib/senarai'

Page({
  build() {
    const kini = bacaNiat()
    senarai('Zikir untuk', NIAT.map(({ teks }, i) => ({
      teks,
      aktif: i === kini,
      buat: () => {
        simpanNiat(i)
        back()
      },
    })))
  },

  onDestroy() {
    hentiSemua()
  },
})
