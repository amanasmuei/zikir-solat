"""Jana ikon app (248 px, bulat).

Guna: python3 tools/ikon.py <1-4> [fail keluaran]
1 masjid senja, 2 bintang emas, 3 tasbih mutiara, 4 masjid malam
"""
import math
import pathlib
import sys

from playwright.sync_api import sync_playwright

LALAI = pathlib.Path(__file__).resolve().parent.parent / 'assets/common.r/icon.png'
KUBAH = 'M124 84C130 104 170 116 170 154V160H78V154C78 116 118 104 124 84Z'


def masjid(warna, pintu):
    menara = ''.join(f'<path d="M{x-8} 214V122L{x} 98 {x+8} 122V214Z"/><rect x="{x-11}" y="134" width="22" height="7" rx="2"/>' for x in (54, 194))
    return (f'<g fill="{warna}"><path d="{KUBAH}"/><rect x="72" y="156" width="104" height="60"/>{menara}<rect y="196" width="248" height="52"/></g>'
            f'<path d="M108 197V180C108 168 120 164 124 156 128 164 140 168 140 180V197Z" fill="{pintu}"/>')


def sabit(x, y, r, warna):
    """Bulan sabit: bulatan ditolak bulatan yang teranjak."""
    return (f'<mask id="s{x}"><rect width="248" height="248" fill="#fff"/><circle cx="{x+r*.42}" cy="{y-r*.2}" r="{r*.82}" fill="#000"/></mask>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="{warna}" mask="url(#s{x})"/>')


def bintang(r, lain):
    h = r / math.sqrt(2)
    p = f'<rect x="{124-h:.1f}" y="{124-h:.1f}" width="{2*h:.1f}" height="{2*h:.1f}" rx="5" {lain}/>'
    return p + f'<g transform="rotate(45 124 124)">{p}</g>'


def latar(*warna):
    henti = ''.join(f'<stop offset="{i/(len(warna)-1)}" stop-color="{w}"/>' for i, w in enumerate(warna))
    return f'<linearGradient id="l" x2="0" y2="1">{henti}</linearGradient>'


EMAS = '<linearGradient id="e" x2="1" y2="1"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#f6c453"/><stop offset="1" stop-color="#c98a1b"/></linearGradient>'
MUTIARA = ('<radialGradient id="m" cx=".36" cy=".3" r=".8"><stop stop-color="#eafff6"/><stop offset=".3" stop-color="#5ee0b0"/>'
           '<stop offset="1" stop-color="#0b7a57"/></radialGradient>')

n = 15
a0, a1 = 112, 428  # celah di bawah untuk jambul
manik = ''.join(f'<circle cx="{124+78*math.cos(a):.1f}" cy="{108+78*math.sin(a):.1f}" r="14.2" fill="url(#m)"/>'
                for a in (math.radians(a0 + i * (a1 - a0) / (n - 1)) for i in range(n)))
IKON = {
    '1': (latar('#2a1a55', '#9c3563', '#f58a4b', '#ffc46b') , sabit(124, 54, 19, '#fff3cf') + masjid('#1a0f2e', '#ffc46b')),
    '2': (latar('#12604a', '#062a20') + EMAS,
          bintang(98, 'fill="#0a3f30" stroke="url(#e)" stroke-width="7"') + sabit(118, 126, 45, 'url(#e)')
          + '<path d="M151 98l4.6 11.4 12.3.9-9.4 7.9 3 12-10.5-6.5-10.5 6.5 3-12-9.4-7.9 12.3-.9z" fill="url(#e)"/>'),
    '3': (latar('#123a35', '#04100e') + EMAS + MUTIARA,
          manik + '<circle cx="124" cy="188" r="10" fill="url(#e)"/><path d="M118 196h12l7 36q-13 7-26 0z" fill="url(#e)"/>' + sabit(120, 108, 31, '#fff')),
    '4': (latar('#050a24', '#14245c', '#2f56a6') + EMAS,
          ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".85"/>' for x, y, r in ((66, 66, 2.6), (184, 58, 3), (204, 92, 2.2), (42, 96, 2.2), (92, 38, 2.2), (160, 30, 2)))
          + sabit(124, 54, 20, 'url(#e)') + masjid('#e9f1ff', '#f6c453')),
}


def jana(pilihan, keluaran):
    defs, isi = IKON[pilihan]
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="248" height="248" style="display:block"><defs>{defs}'
           f'<clipPath id="b"><circle cx="124" cy="124" r="124"/></clipPath></defs><g clip-path="url(#b)"><rect width="248" height="248" fill="url(#l)"/>{isi}</g></svg>')
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        h = b.new_page(viewport={'width': 248, 'height': 248})
        h.set_content(f'<style>body{{margin:0}}</style>{svg}')
        h.screenshot(path=str(keluaran), omit_background=True)
        b.close()


if __name__ == '__main__':
    jana(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else LALAI)
