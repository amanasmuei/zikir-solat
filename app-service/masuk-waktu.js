// Dibangunkan oleh penggera apabila masuk waktu solat
import { notify } from '@zos/notification'
import { bacaGetaran, bacaZon } from '../lib/simpan'
import { jadualkan } from '../lib/penggera'

AppService({
  onInit(nama) {
    if (!bacaGetaran()) return
    const zon = bacaZon()
    notify({
      title: 'Masuk waktu ' + (nama || 'solat'),
      content: zon ? zon.label : 'Waktu solat',
      actions: [],
      vibrate: 5,
    })
    if (jadualkan() < 5) {
      notify({
        title: 'Data waktu solat hampir habis',
        content: 'Buka app Zikir Solat berdekatan telefon untuk kemas kini.',
        actions: [],
      })
    }
  },
})
