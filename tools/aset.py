"""Jana semua imej dan fon dalam assets/common.r.

Skala reka bentuk ialah 480 px; Zeus mengecilkan imej ikut skrin jam.

Guna: python3 tools/aset.py <folder node_modules>
Folder itu perlu ada @fontsource/amiri dan @fontsource/outfit (kedua-duanya SIL OFL).
Perlu juga Google Chrome dan pakej Python: playwright, fonttools, brotli.
"""
import base64
import math
import pathlib
import sys

from fontTools import subset
from playwright.sync_api import sync_playwright

NM = pathlib.Path(sys.argv[1]) / '@fontsource'
OUT = pathlib.Path(__file__).resolve().parent.parent / 'assets/common.r'
AMIRI = base64.b64encode((NM / 'amiri/files/amiri-arabic-400-normal.woff2').read_bytes()).decode()
S = 480


def fon(berat, nama, aksara):
    (OUT / 'fonts').mkdir(parents=True, exist_ok=True)
    f = subset.load_font(str(NM / f'outfit/files/outfit-latin-{berat}-normal.woff2'), subset.Options())
    s = subset.Subsetter(subset.Options(layout_features=['kern', 'tnum']))
    s.populate(text=aksara)
    s.subset(f)
    f.flavor = None
    f.save(OUT / 'fonts' / nama)


def bintang(cx, cy, r):
    """Bintang lapan bucu: dua segi empat bertindih."""
    h = r / math.sqrt(2)
    return (f'<rect x="{cx-h:.1f}" y="{cy-h:.1f}" width="{2*h:.1f}" height="{2*h:.1f}"/>'
            f'<rect x="{cx-h:.1f}" y="{cy-h:.1f}" width="{2*h:.1f}" height="{2*h:.1f}" transform="rotate(45 {cx} {cy})"/>')


def tasbih():
    c, r, n = S / 2, 222, 33
    titik = [(c + r * math.cos(a), c + r * math.sin(a))
             for a in (math.radians(-90 + (i + .5) * 360 / n) for i in range(n))]
    lubang = ''.join(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="12.5"/>' for x, y in titik)
    kilat = ''.join(f'<use href="#k" x="{x:.2f}" y="{y:.2f}"/>' for x, y in titik)
    corak = ''.join(bintang(i * 60, j * 60, 30) for i in range(9) for j in range(9))
    return f'''<defs>
<mask id="m"><rect width="480" height="480" fill="#fff"/><g fill="#000">{lubang}</g></mask>
<radialGradient id="g"><stop offset="0" stop-color="#0d1f1d"/><stop offset=".62" stop-color="#081211"/><stop offset=".86" stop-color="#000"/></radialGradient>
<radialGradient id="f"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".68" stop-color="#fff"/><stop offset=".86" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="c"><rect width="480" height="480" fill="url(#f)"/></mask>
<radialGradient id="b" cx=".5" cy=".5" r=".5"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
<radialGradient id="h"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<g id="k"><circle r="13" fill="url(#b)"/><ellipse cx="-3.6" cy="-4.6" rx="5" ry="4" fill="url(#h)"/></g></defs>
<g mask="url(#m)"><rect width="480" height="480" fill="url(#g)"/>
<g mask="url(#c)" fill="none" stroke="#5eead4" stroke-opacity=".17" stroke-width="1.2">{corak}</g>
<circle cx="240" cy="240" r="222" fill="none" stroke="#41535a" stroke-width="2"/></g>
{kilat}<path d="M240 10l6 8-6 8-6-8z" fill="#fcd34d"/>'''


MASJID = ('M0 150V128H60V118H84V128H112V96L116 78 120 96V128H150V112H172C172 98 184 92 192 82 200 92 212 98 212 112H214'
          'C214 88 232 78 240 60 248 78 266 88 266 112H268C268 98 280 92 288 82 296 92 308 98 308 112H330V128H360V96L364 78 368 96V128'
          'H396V120H424V128H480V150Z')
LANGIT = {  # warna atas, tengah, ufuk
    'malam': ('#050a1f', '#0f1c46', '#26356f'),
    'subuh': ('#141a4a', '#4c3a82', '#d98a6a'),
    'pagi': ('#0f4a86', '#2d7fb8', '#e9c58a'),
    'tengahari': ('#0b4f8f', '#1c78b8', '#5fb0d6'),
    'petang': ('#234a78', '#9a6a4e', '#e8a04c'),
    'maghrib': ('#2a1a55', '#8c2f5e', '#ee7a45'),
}


def langit(nama):
    a, t, u = LANGIT[nama]
    bintang_ = ''
    if nama in ('malam', 'subuh'):
        bintang_ = ''.join(
            f'<circle cx="{(i * 97 + 41) % 470}" cy="{(i * 53 + 13) % 104}" r="{.8 + i % 3 * .5}" fill="#fff" opacity="{.35 + i % 4 * .15:.2f}"/>'
            for i in range(60 if nama == 'malam' else 26)
            if not (20 < (i * 53 + 13) % 104 < 97 and 65 < (i * 97 + 41) % 470 < 415))  # jauhi teks
    return f'''<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="{a}"/><stop offset=".5" stop-color="{t}"/>
<stop offset=".92" stop-color="{u}"/></linearGradient></defs><rect width="480" height="170" fill="url(#g)"/>{bintang_}'''


def bulat(r, stop):
    return (f'<defs><radialGradient id="g">{stop}</radialGradient></defs>'
            f'<circle cx="{r}" cy="{r}" r="{r}" fill="url(#g)"/>')


def kapsul(w, h, r, atas, bawah, garis):
    return (f'<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="{atas}"/><stop offset="1" stop-color="{bawah}"/></linearGradient></defs>'
            f'<rect x="1" y="1" width="{w-2}" height="{h-2}" rx="{r}" fill="url(#g)" stroke="{garis}" stroke-width="1.5"/>')


GELAP, TEKAN, AKTIF = ('#1b2a2c', '#111b1d', '#2c4144'), ('#34504f', '#243a3a', '#5b8480'), ('#14493a', '#0c2f26', '#34d399')
IKON = {
    'reset': '<path d="M21 32a11 11 0 1 0 3.6-8.1"/><path d="M24 17v7h7"/>',
    'tolak': '<path d="M22 32h20"/>',
    'tambah': '<path d="M22 32h20M32 22v20"/>',
    'senarai': '<path d="M28 23h14M28 32h14M28 41h14"/><path d="M21 23h.01M21 32h.01M21 41h.01"/>',
}
ZIKIR = {
    'subhanallah': 'سُبْحَانَ ٱللَّٰه',
    'alhamdulillah': 'ٱلْحَمْدُ لِلَّٰه',
    'allahuakbar': 'ٱللَّٰهُ أَكْبَر',
    'istighfar': 'أَسْتَغْفِرُ ٱللَّٰه',
    'selawat': 'ٱللَّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّد',
    'tahlil': 'لَا إِلَٰهَ إِلَّا ٱللَّٰه',
    'bebas': 'ذِكْر',
    'wabihamdih': 'سُبْحَانَ ٱللَّٰهِ وَبِحَمْدِهِ',
    'pagi': 'أَذْكَارُ ٱلصَّبَاح',
    'petang': 'أَذْكَارُ ٱلْمَسَاء',
}
SAIZ = {'selawat': 31, 'wabihamdih': 33}
# Bacaan panjang. Rujukan: Hisn al-Muslim 86, 87, 97; doa berbuka Abu Dawud 2357.
PANJANG = {
    'bismillah': ('بِسْمِ ٱللَّٰهِ ٱلَّذِي لَا يَضُرُّ مَعَ ٱسْمِهِ<br>شَيْءٌ فِي ٱلْأَرْضِ وَلَا فِي ٱلسَّمَاءِ<br>وَهُوَ ٱلسَّمِيعُ ٱلْعَلِيمُ', 320, 27, 42),
    'raditu': ('رَضِيتُ بِٱللَّٰهِ رَبًّا وَبِٱلْإِسْلَامِ دِينًا<br>وَبِمُحَمَّدٍ نَبِيًّا', 320, 29, 56),
    'auzu': ('أَعُوذُ بِكَلِمَاتِ ٱللَّٰهِ ٱلتَّامَّاتِ<br>مِنْ شَرِّ مَا خَلَقَ', 320, 29, 56),
    'berbuka': ('ذَهَبَ ٱلظَّمَأُ وَٱبْتَلَّتِ ٱلْعُرُوقُ<br>وَثَبَتَ ٱلْأَجْرُ إِنْ شَاءَ ٱللَّٰهُ', 340, 31, 58),
    # Petikan al-Quran, disalin daripada pakej quran-json (The Noble Qur'an Encyclopedia).
    # Tanwin terbuka ditukar kepada tanda piawai kerana kod asalnya khas untuk fon Mushaf Madinah.
    'doa_ibubapa': ('رَّبِّ ٱرۡحَمۡهُمَا<br>كَمَا رَبَّيَانِي صَغِيرًا', 320, 31, 58),  # 17:24
    'doa_mukmin': ('رَبَّنَا ٱغۡفِرۡ لَنَا وَلِإِخۡوَٰنِنَا<br>ٱلَّذِينَ سَبَقُونَا بِٱلۡإِيمَٰنِ', 320, 28, 56),  # 59:10
    'doa_keluarga': ('رَبَّنَا هَبۡ لَنَا مِنۡ أَزۡوَٰجِنَا<br>وَذُرِّيَّـٰتِنَا قُرَّةَ أَعۡيُنٍ', 320, 29, 58),  # 25:74
}

gambar = {'tasbih': (S, S, tasbih()), 'kosong': (300, 270, '')}
gambar['tekan'] = (300, 270, '<defs><radialGradient id="g"><stop stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>'
                   '</radialGradient></defs><ellipse cx="150" cy="135" rx="150" ry="135" fill="url(#g)"/>')
for nama, w in {'hijau': '#34d399', 'emas': '#fbbf24', 'biru': '#60a5fa', 'ungu': '#c4b5fd'}.items():
    gambar[f'cahaya_{nama}'] = (320, 320, bulat(160, f'<stop stop-color="{w}" stop-opacity=".42"/><stop offset=".5" stop-color="{w}" stop-opacity=".14"/><stop offset="1" stop-color="{w}" stop-opacity="0"/>'))
gambar['kilau'] = (72, 72, bulat(36, '<stop stop-color="#fff"/><stop offset=".22" stop-color="#fff" stop-opacity=".8"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>'))
gambar['riak'] = (320, 320, '<circle cx="160" cy="160" r="155" fill="none" stroke="#fff" stroke-width="5"/>')
for nama in LANGIT:
    gambar[f'langit_{nama}'] = (480, 170, langit(nama))
gambar['masjid'] = (480, 170, f'<rect y="156" width="480" height="14"/><g transform="translate(91.2 77) scale(.62)"><path d="{MASJID}"/>'
                    '<path d="M244 45a7 7 0 1 0 0 12 5.6 5.6 0 1 1 0-12z" fill="#fcd34d"/></g>')
gambar['matahari'] = (90, 90, bulat(45, '<stop stop-color="#fff8dc"/><stop offset=".36" stop-color="#ffe9a8"/><stop offset=".4" stop-color="#ffd977" stop-opacity=".5"/><stop offset="1" stop-color="#ffd977" stop-opacity="0"/>'))
gambar['bulan'] = (90, 90, bulat(45, '<stop stop-color="#dbe7ff" stop-opacity=".35"/><stop offset="1" stop-color="#dbe7ff" stop-opacity="0"/>')
                   + '<path d="M52 28a18 18 0 1 0 9 27 15 15 0 0 1-9-27z" fill="#f4f1de"/>')
for i, k in enumerate((GELAP, TEKAN)):
    gambar[f'pil{i}'] = (230, 58, kapsul(230, 58, 28, *k))
    gambar[f'baris{i}'] = (380, 80, kapsul(380, 80, 39, *k))
    gambar[f'kad{i}'] = (400, 100, kapsul(400, 100, 34, *k))
    for nama, d in IKON.items():
        gambar[f'{nama}{i}'] = (64, 64, kapsul(64, 64, 31, *k) + f'<g fill="none" stroke="#e2efec" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">{d}</g>')
gambar['baris_aktif'] = (380, 80, kapsul(380, 80, 39, *AKTIF))
gambar['kad_aktif'] = (400, 100, kapsul(400, 100, 34, *AKTIF))
gambar['kad_kosong'] = (400, 100, '')
MUTIARA = {'mutiara0': ('#6d858c', '#33474f', '#131d21'), 'mutiara1': ('#d6fff0', '#34d399', '#0a7352'),
           'mutiara2': ('#26343a', '#141d21', '#0a0f11')}  # belum, sudah, belum masuk waktu
for nama, (a, t, h) in MUTIARA.items():
    gambar[nama] = (104, 104, f'<defs><radialGradient id="g" cx=".36" cy=".28" r=".85"><stop stop-color="{a}"/><stop offset=".38" stop-color="{t}"/>'
                    f'<stop offset="1" stop-color="{h}"/></radialGradient></defs><circle cx="52" cy="52" r="48" fill="url(#g)"/>'
                    f'<ellipse cx="38" cy="22" rx="13" ry="6" fill="#fff" opacity="{.1 if nama == 'mutiara2' else .35}" transform="rotate(-24 38 22)"/>')
gambar['mutiara_kosong'] = (104, 104, '')
gambar['mutiara_tekan'] = (104, 104, '<circle cx="52" cy="52" r="48" fill="#fff" fill-opacity=".2"/>')
gambar['tengah_kosong'] = (150, 110, '')
gambar['tengah_tekan'] = (150, 110, '<rect width="150" height="110" rx="40" fill="#fff" fill-opacity=".1"/>')
gambar['kad_tekan'] = (400, 100, '<rect width="400" height="100" rx="34" fill="#fff" fill-opacity=".14"/>')
gambar['suis1'] = (84, 48, kapsul(84, 48, 23, '#34d399', '#10b981', '#6ee7b7'))
gambar['suis0'] = (84, 48, kapsul(84, 48, 23, '#33474a', '#263638', '#4a6165'))
gambar['suis_tombol'] = (38, 38, '<circle cx="19" cy="19" r="18" fill="#fff"/>')

aksara = ''.join(chr(i) for i in range(32, 127))
fon(400, 'teks.ttf', aksara)
fon(300, 'nombor.ttf', '0123456789:')
for f in OUT.glob('*.png'):
    if f.name != 'icon.png':
        f.unlink()

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    hal = b.new_page(viewport={'width': S, 'height': S})

    def tangkap(nama, w, h, isi, css=''):
        hal.set_content(f'<meta charset=utf-8><style>@font-face{{font-family:A;src:url(data:font/woff2;base64,{AMIRI})}}'
                        f'body{{margin:0;{css}}}</style>{isi}')
        hal.evaluate('document.fonts.ready')
        hal.screenshot(path=str(OUT / f'{nama}.png'), omit_background=True, clip={'x': 0, 'y': 0, 'width': w, 'height': h})

    for nama, (w, h, isi) in gambar.items():
        tangkap(nama, w, h, f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="display:block">{isi}</svg>')
    for nama, t in ZIKIR.items():
        saiz = SAIZ.get(nama, 36)
        tangkap(f'z_{nama}', 278, 80, f'<div dir=rtl style="width:278px;height:80px;overflow:hidden">{t}</div>',
                f'font:{saiz}px/95px A;color:#fff;text-align:center;white-space:nowrap')
    for nama, (t, w, saiz, tinggi) in PANJANG.items():
        tangkap(f'p_{nama}', w, 140, f'<div dir=rtl style="width:{w}px;height:134px;padding-top:6px;display:flex;align-items:center;justify-content:center;text-wrap:balance"><div>{t}</div></div>',
                f'font:{saiz}px/{tinggi}px A;color:#fff;text-align:center')
    b.close()
