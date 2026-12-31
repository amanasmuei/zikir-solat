import * as alarm from '@zos/alarm'
import { bacaBaris, bacaGetaran, bacaLaras, bacaPuasa, bacaSahur } from './simpan'
import { berpuasa } from './hijrah'
import { seterusnya } from './waktu'

const SEBELUM_IMSAK = 60 * 60 // kejut sahur sejam sebelum imsak

// Sahur dan imsak bagi hari-hari puasa yang akan datang
function acaraPuasa(baris, kini) {
  const pilihan = bacaPuasa()
  const laras = bacaLaras(baris)
  const hasil = []
  baris.forEach((b) => {
    if (!b[6] || b[6] <= kini || !berpuasa(b, pilihan, laras)) return
    if (bacaSahur()) hasil.push({ nama: 'Sahur', masa: b[6] - SEBELUM_IMSAK })
    hasil.push({ nama: 'Imsak', masa: b[6] })
  })
  return hasil.filter((a) => a.masa > kini)
}

// Buang penggera lama, kemudian set 5 acara seterusnya.
// Pulangkan bilangan yang berjaya diset.
export function jadualkan() {
  ;(alarm.getAllAlarms() || []).forEach((id) => alarm.cancel(id))
  if (!bacaGetaran()) return 0
  const kini = Math.floor(Date.now() / 1000)
  const baris = bacaBaris()
  return seterusnya(baris, kini, 5)
    .concat(acaraPuasa(baris, kini))
    .sort((a, b) => a.masa - b.masa)
    .slice(0, 5)
    .filter(
      (s) =>
        alarm.set({
          url: 'app-service/masuk-waktu',
          time: s.masa,
          param: s.nama,
          repeat_type: alarm.REPEAT_ONCE,
          store: true,
        }) !== 0,
    ).length
}
