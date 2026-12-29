import pathlib, re
base = pathlib.Path.home()/"workspace/spotify-painel"
src = (base/"exemplo-piano-interativo/index.html").read_text()
# remove selo EXEMPLO (div + css)
out = re.sub(r'<div class="g9seal">[^<]*</div>', '', src)
out = re.sub(r'\.g9seal\{[^}]*\}\n?', '', out)
assert 'EXEMPLO' not in out, 'selo restou'
assert 'AudioContext' in out and 'g5list' in out and 'piano9' in out
(base/"cloudflare/index.html").write_text(out)
print(len(out.encode()), 'bytes')
