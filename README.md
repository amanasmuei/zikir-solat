<div align="center">

<img src="assets/common.r/icon.png" width="96" alt="Ikon Zikir Solat">

# Zikir Solat

**Tasbih digital dan waktu solat Malaysia untuk jam Amazfit**

![Zepp OS](https://img.shields.io/badge/Zepp%20OS-API%204.0%2B-0f3d2e)
![Versi](https://img.shields.io/badge/versi-1.1.0-34d399)
![Bahasa](https://img.shields.io/badge/bahasa-Melayu-fbbf24)

<img src="docs/pratonton.png" width="760" alt="Skrin zikir, pilihan zikir dan waktu solat">

<sub>Pratonton simulasi dengan waktu contoh.</sub>

</div>

> **In English:** a digital tasbih (dhikr counter) and Malaysian prayer times app for Amazfit watches running Zepp OS. The interface is in Malay.

## Ciri-ciri

**Zikir**

- Cincin 33 manik yang menyala mengikut kiraan, dengan warna berbeza bagi setiap zikir
- Lima set: Lepas solat (33 x 3), Istighfar, Selawat, Tahlil dan kiraan bebas
- Getaran berbeza untuk setiap kiraan, sasaran dicapai dan set selesai
- Kira dengan menekan skrin atau butang fizikal atas
- Reset yang boleh dibatalkan dalam 5 saat, dan jumlah zikir harian

**Waktu solat**

- Data JAKIM untuk 60 zon di seluruh Malaysia, dipilih terus pada jam
- Solat seterusnya disorot, dengan kiraan masa yang tinggal
- Getaran dan notifikasi apabila masuk waktu
- Berfungsi tanpa telefon selepas data dimuat turun

## Status

Versi 1.1.0 lulus build Zeus CLI dan ujian simulasi. Ujian pada jam sebenar masih belum dibuat.

| Perkara | Butiran |
| --- | --- |
| Jam sasaran | Amazfit Active 3 Premium (bulat, 466 x 466) |
| Keperluan | Zepp OS dengan API_LEVEL 4.0 ke atas, skrin bulat |
| Telefon | App Zepp, untuk memuat turun waktu solat |

## Pemasangan

Anda perlukan [Node.js](https://nodejs.org) LTS, akaun Zepp, dan jam yang sudah dipasangkan dengan app Zepp.

**1. Sediakan projek**

```bash
npm install -g @zeppos/zeus-cli
git clone https://github.com/amanasmuei/zikir-solat.git
cd zikir-solat
npm install
```

**2. Hidupkan Developer Mode**

Dalam app Zepp, buka **Profile > Settings > About** dan tekan ikon Zepp tujuh kali.

**3. Pasang ke jam**

```bash
zeus login
zeus preview
```

Pilih model jam anda, kemudian imbas kod QR yang keluar menggunakan **Scan** dalam Developer Mode.

**4. Pilih zon**

Dengan telefon berdekatan, buka Zikir Solat pada jam dan tekan **Pilih zon solat**.

## Cara guna

| Tindakan | Hasil |
| --- | --- |
| Tekan bahagian tengah skrin | Tambah satu kiraan |
| Tekan butang fizikal atas | Tambah satu kiraan |
| Ikon kiri | Reset kiraan |
| Ikon kanan | Pilih set zikir |
| Butang bawah | Buka waktu solat, atau batalkan reset |

Buka app sekurang-kurangnya sekali sebulan berdekatan telefon supaya data waktu solat dikemas kini.

## Pembangunan

```bash
zeus dev      # jalankan dalam simulator Zepp OS
zeus build    # bina pakej .zab
```

```text
app-service/   Notifikasi masuk waktu
app-side/      Muat turun data, berjalan dalam app Zepp di telefon
assets/        Ikon dan imej
lib/           Logik zikir, waktu solat, zon, simpanan dan penggera
page/          Skrin: zikir, pilihan zikir, waktu solat, zon
tools/         Skrip penjana imej
```

| Untuk mengubah | Sunting |
| --- | --- |
| Set zikir dan sasaran | `lib/zikir.js` |
| Warna | `lib/gaya.js` |
| Senarai zon | `lib/zon.js` |
| Imej dan teks Arab | `tools/aset.py` |

`appId` dalam `app.json` hanya untuk ujian. Untuk menerbitkan app, daftar di [Zepp Open Platform](https://console.zepp.com) dan gantikannya dengan `appId` anda.

## Privasi

Kiraan zikir dan tetapan disimpan pada jam sahaja. Untuk mendapatkan waktu solat, app menghantar kod zon, tahun dan bulan kepada api.waktusolat.app.

## Penghargaan

- Waktu solat: JAKIM, melalui [api.waktusolat.app](https://api.waktusolat.app)
- Teks Arab: fon [Amiri](https://github.com/aliftype/amiri), lesen SIL Open Font License 1.1
- Komunikasi jam dan telefon: [ZML](https://github.com/zepp-health/zml)

Projek ini bebas dan tiada kaitan rasmi dengan JAKIM, Amazfit atau Zepp Health.
