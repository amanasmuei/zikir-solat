# Zikir Solat (Amazfit Active 3 Premium, Zepp OS)

Zikir digital dan waktu solat Malaysia. Data JAKIM melalui api.waktusolat.app.

![Pratonton](docs/pratonton.png)

Pratonton di atas dijana dengan jam simulasi, bukan jam sebenar.

## Guna

- Tekan mana-mana bahagian tengah untuk kira, atau butang fizikal atas.
- Ikon kiri: reset. Pil bawah menawarkan "Batal reset" selama 5 saat.
- Ikon kanan: pilih zikir. Pil bawah: waktu solat.

## Pasang ke jam

1. Pasang Node.js (LTS) dari nodejs.org di komputer.
2. Buka terminal dalam folder ini, kemudian:

       npm install -g @zeppos/zeus-cli
       npm install
       zeus login
       zeus preview

   Bila ditanya, pilih Active 3 Premium. Kod QR akan keluar.
3. Dalam app Zepp di telefon: Profile > Settings > About, tekan ikon Zepp 7 kali
   untuk hidupkan Developer Mode.
4. Dalam Developer Mode, pilih Scan dan imbas kod QR.
5. Di jam: buka Zikir Solat > Waktu solat > Pilih zon. Pastikan telefon berdekatan.

## Ubah sendiri

- Set zikir dan sasaran: `lib/zikir.js`
- Warna: `lib/gaya.js`
- Zon: `lib/zon.js`
- Imej dan teks Arab: `tools/aset.py` (font Amiri, SIL OFL)

`appId` 20001 dalam `app.json` hanya untuk ujian. Untuk terbitkan di Zepp App Store,
daftar app di console.zepp.com dan guna appId anda sendiri.
