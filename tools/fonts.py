"""Cuts the four typefaces down to the characters the game uses. Put the .ttf files in fonts/ first (Google Fonts: Yuji Boku, Zen Antique, Zen Kaku Gothic New)."""
import glob, os, subprocess
text = ''.join(open(f, encoding='utf8').read() for f in glob.glob('src/*.js') + ['index.html', 'src/style.css'])
wide = ''.join(sorted({c for c in text if ord(c) > 126})); latin = ''.join(map(chr, range(32, 127))) + '’‘“”…–−×·∞'
os.makedirs('public/fonts', exist_ok=True)
for src, out, chars in [('YujiBoku-Regular', 'boku', wide), ('ZenAntique-Regular', 'antique', latin), ('ZenKakuGothicNew-Medium', 'kaku', latin + '↑↓←→' + wide), ('ZenKakuGothicNew-Bold', 'kaku-bold', latin + '↑↓←→')]:
    subprocess.run(['pyftsubset', f'fonts/{src}.ttf', f'--text={chars}', '--flavor=woff2', f'--output-file=public/fonts/{out}.woff2', '--layout-features=*'], check=True); print(out, os.path.getsize(f'public/fonts/{out}.woff2'))
