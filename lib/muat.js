import { bacaBaris, bacaZon, simpanWaktu } from './simpan'
import { perluKemasKini } from './waktu'
import { jadualkan } from './penggera'

// Ambil waktu solat melalui telefon jika perlu. page = halaman BasePage (zml).
// Pulangkan true jika data baru disimpan; gagal sambungan akan throw.
export async function kemasKini(page, paksa) {
  const zon = bacaZon()
  const kini = Math.floor(Date.now() / 1000)
  if (!zon || (!paksa && !perluKemasKini(bacaBaris(), kini))) return false
  const jawapan = await page.request({ method: 'WAKTU', params: { zon: zon.kod, kini } }, { timeout: 25000 })
  if (!jawapan || !jawapan.baris || !jawapan.baris.length) throw new Error('tiada data')
  // Zon mungkin sudah ditukar semasa menunggu
  const semasa = bacaZon()
  if (!semasa || semasa.kod !== zon.kod) return false
  simpanWaktu({ zon: zon.kod, baris: jawapan.baris })
  jadualkan()
  return true
}
