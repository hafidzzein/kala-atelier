# Beri nomor versi pada JS dan CSS supaya browser tidak mencampur file lama dengan yang baru.
# Jalankan sebelum commit setiap kali js/ atau styles.css berubah:  python tools/versi.py
import glob, hashlib, io, re

files = sorted(glob.glob('js/*.js')) + ['styles.css']
h = hashlib.sha1()
for f in files:
    h.update(open(f, 'rb').read().replace(b'\r\n', b'\n'))
v = h.hexdigest()[:8]

for page in glob.glob('*.html'):
    s = io.open(page, encoding='utf8', newline='').read()
    nl = '\r\n' if '\r\n' in s else '\n'
    # impor antarmodul diarahkan ke alamat berversi lewat importmap
    s = re.sub(r'[ \t]*"\./js/[^"]+": "[^"]+",\r?\n', '', s)
    lines = ''.join(f'      "./{f}": "./{f}?v={v}",{nl}' for f in (p.replace('\\', '/') for p in files[:-1]))
    s = re.sub(r'("imports": \{\r?\n)', lambda m: m.group(1) + lines, s)
    s = re.sub(r'(href="styles\.css)(\?v=\w+)?"', rf'\1?v={v}"', s)
    s = re.sub(r'(src="js/\w+\.js)(\?v=\w+)?"', rf'\1?v={v}"', s)
    io.open(page, 'w', encoding='utf8', newline='').write(s)
print('versi', v)
