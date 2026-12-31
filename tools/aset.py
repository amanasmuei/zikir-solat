"""Jana semua imej dalam assets/common.r (skala 480 px; Zeus mengecilkannya ikut skrin jam).

Guna: python3 tools/aset.py <amiri-arabic-400-normal.woff2>
Perlu Google Chrome dan Pillow. Font Amiri: lesen SIL OFL.
"""
import base64, math, pathlib, subprocess, sys, tempfile

OUT = pathlib.Path(__file__).parent.parent / 'assets/common.r'
S = 480
FONT = base64.b64encode(pathlib.Path(sys.argv[1]).read_bytes()).decode()


def render(nama, w, h, isi, css=''):
    with tempfile.TemporaryDirectory() as t:
        f = pathlib.Path(t, 'a.html')
        f.write_text(
            f"<meta charset=utf-8><style>@font-face{{font-family:A;src:url(data:font/woff2;base64,{FONT})}}"
            f"body{{margin:0;width:{w}px;height:{h}px;overflow:hidden;{css}}}</style>{isi}", encoding='utf-8')
        subprocess.run(['google-chrome', '--headless', '--no-sandbox', '--hide-scrollbars',
                        '--default-background-color=00000000', '--force-device-scale-factor=1',
                        f'--window-size={w},{h}', '--virtual-time-budget=1500',
                        f'--screenshot={OUT / nama}', f.as_uri()], check=True, capture_output=True)


def svg(w, h, isi):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="display:block">{isi}</svg>'


# Topeng tasbih: hitam legap dengan 33 lubang manik. Cincin warna di bawahnya kelihatan melalui lubang.
c, r, n = S / 2, 222, 33
lubang = ''.join(
    f'<circle cx="{c + r * math.cos(a):.2f}" cy="{c + r * math.sin(a):.2f}" r="11.5"/>'
    for a in (math.radians(-90 + (i + .5) * 360 / n) for i in range(n)))
render('tasbih.png', S, S, svg(S, S, f'''
<defs><mask id="m"><rect width="{S}" height="{S}" fill="#fff"/><g fill="#000">{lubang}</g></mask>
<radialGradient id="g"><stop offset="0" stop-color="#14202b"/><stop offset=".6" stop-color="#080d12"/><stop offset=".9" stop-color="#000"/></radialGradient></defs>
<rect width="{S}" height="{S}" fill="url(#g)" mask="url(#m)"/>'''))

# Kawasan tekan: kosong, dan cahaya lembut semasa ditekan
W, H = 300, 270
render('tekan0.png', W, H, '')
render('tekan1.png', W, H, svg(W, H, f'''<defs><radialGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity=".22"/>
<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse cx="{W/2}" cy="{H/2}" rx="{W/2}" ry="{H/2}" fill="url(#g)"/>'''))

IKON = {
    'reset': '<path d="M20 31a11 11 0 1 0 3.6-8.1"/><path d="M23 16v7h7"/>',
    'senarai': '<path d="M27 22h14M27 31h14M27 40h14"/><path d="M20 22h.01M20 31h.01M20 40h.01"/>',
}
for nama, d in IKON.items():
    for i, bg in enumerate(['#18222d', '#33475a']):
        render(f'{nama}{i}.png', 64, 64, svg(64, 64, f'<g transform="scale(1.0323)"><circle cx="31" cy="31" r="30.5" fill="{bg}"/>'
               f'<g fill="none" stroke="#dbe4ec" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">{d}</g></g>'))

ZIKIR = {
    'subhanallah': 'سُبْحَانَ ٱللَّٰه',
    'alhamdulillah': 'ٱلْحَمْدُ لِلَّٰه',
    'allahuakbar': 'ٱللَّٰهُ أَكْبَر',
    'istighfar': 'أَسْتَغْفِرُ ٱللَّٰه',
    'selawat': 'ٱللَّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّد',
    'tahlil': 'لَا إِلَٰهَ إِلَّا ٱللَّٰه',
    'bebas': 'ذِكْر',
}
for nama, t in ZIKIR.items():
    render(f'z_{nama}.png', 278, 80, f'<div dir=rtl>{t}</div>',
           f'font:{31 if nama == "selawat" else 36}px/95px A;color:#fff;text-align:center;white-space:nowrap')
