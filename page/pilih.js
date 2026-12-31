import { back } from '@zos/router'
import { SET, pilihSet, ringkasan } from '../lib/zikir'
import { bacaZikir, simpanZikir } from '../lib/simpan'
import { senarai } from '../lib/senarai'

Page({
  build() {
    const kini = bacaZikir().set
    senarai(
      'Pilih zikir',
      SET.map((set, i) => ({
        teks: set.nama + '  ' + ringkasan(set),
        aktif: i === kini,
        buat: () => {
          if (i !== kini) simpanZikir(pilihSet(i)) // set sama: kiraan dikekalkan
          back()
        },
      })),
    )
  },
})
