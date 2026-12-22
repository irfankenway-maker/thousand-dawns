"""Cuts the three typefaces down to the characters the game uses. Put the .ttf files in fonts/ first (Google Fonts: Zen Antique, Zen Kaku Gothic New)."""
import os, subprocess
latin = ''.join(map(chr, range(32, 127))) + '’‘“”…–−×·∞'
os.makedirs('public/fonts', exist_ok=True)
for src, out, chars in [('ZenAntique-Regular', 'antique', latin), ('ZenKakuGothicNew-Medium', 'kaku', latin + '↑↓←→'), ('ZenKakuGothicNew-Bold', 'kaku-bold', latin + '↑↓←→')]:
    subprocess.run(['pyftsubset', f'fonts/{src}.ttf', f'--text={chars}', '--flavor=woff2', f'--output-file=public/fonts/{out}.woff2', '--layout-features=*'], check=True); print(out, os.path.getsize(f'public/fonts/{out}.woff2'))
