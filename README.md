<div align="center">

<img src="assets/common.r/icon.png" width="96" alt="Ikon Zikir Solat">

# Zikir Solat

**Tasbih digital dan waktu solat Malaysia untuk jam Amazfit**

![Zepp OS](https://img.shields.io/badge/Zepp%20OS-API%203.6%2B-0f3d2e)
![Versi](https://img.shields.io/badge/versi-1.5.0-34d399)
![Bahasa](https://img.shields.io/badge/bahasa-Melayu-fbbf24)

<img src="docs/animasi.gif" width="300" alt="Animasi kiraan zikir dan waktu solat">

<img src="docs/pratonton.png" width="760" alt="Skrin zikir, waktu solat dan puasa">

<img src="docs/pratonton-jejak.png" width="760" alt="Doa untuk orang tersayang dan jejak solat">

<sub>Pratonton simulasi dengan waktu contoh.</sub>

</div>

> **In English:** a digital tasbih (dhikr counter) and Malaysian prayer times app for Amazfit watches running Zepp OS. The interface is in Malay.

## Ciri-ciri

**Zikir**

- Tasbih 33 manik yang menyala mengikut kiraan, dengan warna berbeza bagi setiap zikir
- Animasi ringan pada setiap kiraan, sasaran dan set selesai
- Tujuh set: Lepas solat (33 x 3), Istighfar, Selawat, Tahlil, kiraan bebas, Zikir pagi dan Zikir petang
- Zikir pagi dan petang naik ke atas senarai pada waktunya
- Getaran berbeza untuk setiap kiraan, sasaran dicapai dan set selesai
- Kira dengan menekan skrin atau butang fizikal atas
- Reset yang boleh dibatalkan dalam 5 saat, dan jumlah zikir harian

**Waktu solat**

- Data JAKIM untuk 60 zon di seluruh Malaysia, dipilih terus pada jam
- Pemandangan langit yang berubah dari Subuh hingga Isyak
- Solat seterusnya disorot, dengan masa yang tinggal; selepas Isyak, waktu esok dipaparkan
- Getaran dan notifikasi apabila masuk waktu
- Berfungsi tanpa telefon selepas data dimuat turun

**Jejak solat dan qada**

- Lima mutiara untuk lima solat, hari ini dan semalam, tanpa markah atau rekod lama
- Baki qada bagi setiap solat fardu
- Selepas zikir lepas solat, app menawarkan untuk menanda solat semasa

**Zikir untuk orang tersayang**

- Pilih ibu bapa, keluarga, yang telah pergi atau semua Muslim
- Apabila set selesai, doa daripada al-Quran dipaparkan

**Puasa dan Hijrah**

- Kiraan masa ke imsak dan berbuka, dengan doa berbuka
- Mod Ramadan hidup sendiri; hari lain boleh dihidupkan untuk puasa sunat
- Peringatan sahur sejam sebelum imsak
- Tarikh Hijrah, hari penting akan datang, serta puasa sunat Isnin, Khamis dan Ayyamul Bidh
- Pelarasan sehari jika pengisytiharan rasmi berbeza daripada takwim

## Status

Senarai perubahan setiap versi ada dalam [CHANGELOG.md](CHANGELOG.md).

Versi 1.5.0 lulus build Zeus CLI. Ia belum disemak dalam simulator Zepp OS atau pada jam sebenar. Butang fizikal berbeza mengikut model, jadi kiraan dengan butang atas belum disahkan pada mana-mana model; tekan skrin untuk mengira.

| Perkara | Butiran |
| --- | --- |
| Jam sasaran | Amazfit Active 3 Premium (bulat, 466 x 466) |
| Keperluan | Zepp OS dengan API_LEVEL 3.6 ke atas, skrin bulat |
| Telefon | App Zepp, untuk memuat turun waktu solat |

### Jam yang disokong

- **Dibina:** `zeus build` berjaya untuk saiz skrinnya.
- **Disimulasi:** setiap skrin disemak dalam simulator pada saiz itu.
- **Diuji:** digunakan pada jam sebenar, termasuk penggera berbunyi.

| Jam | Skrin | API | Status |
| --- | --- | --- | --- |
| Amazfit Active 3 Premium | 466 x 466 | 5.0 | Dibina |
| Amazfit Active 2 (Round) | 466 x 466 | 4.2 | Dibina |
| Amazfit Active Max | 480 x 480 | 5.0 | Dibina |
| Amazfit Balance 2 | 480 x 480 | 5.0 | Dibina |
| Amazfit Balance 3 | 480 x 480 | 5.0 | Dibina |
| Amazfit Balance Ultra | 480 x 480 | 5.0 | Dibina |
| Amazfit Cheetah 2 Pro | 466 x 466 | 5.0 | Dibina |
| Amazfit Cheetah 2 Ultra | 480 x 480 | 5.0 | Dibina |
| Amazfit T-Rex 3 | 480 x 480 | 5.0 | Dibina |
| Amazfit T-Rex 3 Pro (44mm) | 466 x 466 | 5.0 | Dibina |
| Amazfit T-Rex 3 Pro (48mm) | 480 x 480 | 5.0 | Dibina |
| Amazfit T-Rex Ultra 2 | 480 x 480 | 5.0 | Dibina |
| Amazfit Balance | 480 x 480 | 3.7 | Dibina |
| Amazfit GTR 4 | 466 x 466 | 3.6 | Dibina |
| Amazfit Cheetah Pro | 480 x 480 | 3.6 | Dibina |
| Amazfit Cheetah (Round) | 454 x 454 | 3.6 | Dibina |
| Amazfit T-Rex Ultra | 454 x 454 | 3.6 | Dibina |
| Amazfit Falcon | 416 x 416 | 3.6 | Dibina |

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
| Butang bawah | Buka waktu solat atau puasa, atau batalkan reset |
| Waktu solat > Jejak solat | Tanda solat dan kira qada |
| Pilih zikir > Untuk | Pilih niat zikir |
| Waktu solat > Puasa dan Hijrah | Mod puasa, doa berbuka dan hari penting |

Buka app sekurang-kurangnya sekali sebulan berdekatan telefon supaya data waktu solat dikemas kini.

## Sumber bacaan

| Bacaan | Ulangan | Rujukan |
| --- | --- | --- |
| Bismillahillazi la yadurru... | 3, pagi dan petang | Hisn al-Muslim 86 |
| Raditu billahi rabba... | 3, pagi dan petang | Hisn al-Muslim 87 |
| A'uzu bikalimatillah... | 3, petang | Hisn al-Muslim 97 |
| Subhanallahi wa bihamdih | 100, pagi dan petang | Hisn al-Muslim 91 |
| Doa berbuka (Zahabaz zama-u...) | Semasa berbuka | Sunan Abu Dawud 2357 |
| Doa untuk ibu bapa | Selepas set | Petikan al-Isra 17:24 |
| Doa untuk keluarga | Selepas set | Petikan al-Furqan 25:74 |
| Doa untuk yang telah pergi dan semua Muslim | Selepas set | Petikan al-Hasyr 59:10 |

Teks Arab belum disemak oleh ustaz atau pihak berautoriti. Pembetulan amat dialu-alukan melalui Issues.

## Pembangunan

```bash
zeus dev      # jalankan dalam simulator Zepp OS
zeus build    # bina pakej .zab
```

```text
app-service/   Notifikasi masuk waktu
app-side/      Muat turun data, berjalan dalam app Zepp di telefon
assets/        Ikon dan imej
lib/           Logik zikir, waktu solat, Hijrah, puasa, jejak, zon, simpanan, penggera dan animasi
page/          Skrin: zikir, pilihan zikir, niat, waktu solat, puasa, jejak, zon
tools/         Skrip penjana imej dan fon
```

| Untuk mengubah | Sunting |
| --- | --- |
| Set zikir dan sasaran | `lib/zikir.js` |
| Warna | `lib/gaya.js` |
| Senarai zon | `lib/zon.js` |
| Animasi | `lib/gerak.js` |
| Imej, fon dan teks Arab | `tools/aset.py` |
| Ikon app (4 reka bentuk) | `tools/ikon.py` |

`appId` dalam `app.json` hanya untuk ujian. Untuk menerbitkan app, daftar di [Zepp Open Platform](https://console.zepp.com) dan gantikannya dengan `appId` anda.

## Privasi

Kiraan zikir, jejak solat, qada, pilihan puasa dan tetapan disimpan pada jam sahaja. Untuk mendapatkan waktu solat, app menghantar kod zon, tahun dan bulan kepada api.waktusolat.app.

## Penghargaan

- Waktu solat, imsak dan tarikh Hijrah: JAKIM, melalui [api.waktusolat.app](https://api.waktusolat.app)
- Teks al-Quran: The Noble Qur'an Encyclopedia, melalui [quran-json](https://github.com/risan/quran-json) (CC BY-SA 4.0), dengan tanda tanwin dipiawaikan untuk fon Amiri
- Fon: [Amiri](https://github.com/aliftype/amiri) untuk teks Arab dan [Outfit](https://github.com/Outfitio/Outfit-Fonts) untuk antara muka, kedua-duanya SIL Open Font License 1.1
- Komunikasi jam dan telefon: [ZML](https://github.com/zepp-health/zml)

Projek ini bebas dan tiada kaitan rasmi dengan JAKIM, Amazfit atau Zepp Health.
