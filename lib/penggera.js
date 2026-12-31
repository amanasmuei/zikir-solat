import * as alarm from '@zos/alarm'
import { bacaBaris, bacaGetaran } from './simpan'
import { seterusnya } from './waktu'

// Buang penggera lama, kemudian set 5 solat seterusnya.
// Pulangkan bilangan yang berjaya diset.
export function jadualkan() {
  ;(alarm.getAllAlarms() || []).forEach((id) => alarm.cancel(id))
  if (!bacaGetaran()) return 0
  const kini = Math.floor(Date.now() / 1000)
  return seterusnya(bacaBaris(), kini, 5).filter(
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
