// Berjalan dalam app Zepp di telefon: ambil data JAKIM melalui api.waktusolat.app
import { BaseSideService } from '@zeppos/zml/base-side'

async function bulan(zon, tahun, bln) {
  const r = await fetch({
    url: `https://api.waktusolat.app/v2/solat/${zon}?year=${tahun}&month=${bln}`,
    method: 'GET',
  })
  const b = typeof r.body === 'string' ? JSON.parse(r.body) : r.body
  if (!b || !b.prayers || !b.prayers.length) throw new Error('Tiada data')
  return b.prayers.map((p) => [
    p.fajr, p.syuruk, p.dhuhr, p.asr, p.maghrib, p.isha,
    p.imsak || p.fajr - 600,
    Number(String(p.hijri || 0).replace(/-/g, '')) || 0,
  ])
}

async function ambil({ zon, kini }) {
  const d = new Date((kini + 8 * 3600) * 1000)
  const tahun = d.getUTCFullYear()
  const bln = d.getUTCMonth() + 1
  const baris = await bulan(zon, tahun, bln)
  try {
    const depan = bln === 12 ? await bulan(zon, tahun + 1, 1) : await bulan(zon, tahun, bln + 1)
    return baris.concat(depan)
  } catch (e) {
    return baris // Bulan depan mungkin belum diterbitkan
  }
}

AppSideService(
  BaseSideService({
    onInit() {},
    onRequest(req, res) {
      if (req.method !== 'WAKTU') return
      ambil(req.params).then(
        (baris) => res(null, { baris }),
        (e) => res(null, { ralat: String(e) }),
      )
    },
    onRun() {},
    onDestroy() {},
  }),
)
