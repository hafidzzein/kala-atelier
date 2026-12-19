# Mengisi area kosong atlas dengan warna tepi terdekat (pull-push), lalu menyimpan WebP.
#   python tools/isi_tepi.py <folder hasil panggang> assets/ruang [nomor ruang, misalnya 56]
import sys, os
import numpy as np
from PIL import Image
src, dst = sys.argv[1:3]
for i in (int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '01234')):
    a = np.asarray(Image.open(os.path.join(src, f'ruang{i}.png')).convert('RGB'), np.float32)
    w = (a.sum(2, keepdims=True) > 0).astype(np.float32)
    lv = [(a * w, w)]
    while lv[-1][0].shape[0] > 1:
        c, q = lv[-1]
        f = lambda t: t[0::2, 0::2] + t[1::2, 0::2] + t[0::2, 1::2] + t[1::2, 1::2]
        c, q = f(c), f(q); s = np.maximum(q, 1); lv.append((c / s, q / s))
    out = lv[-1][0] / np.maximum(lv[-1][1], 1e-6)
    for c, q in reversed(lv[:-1]):
        up = out.repeat(2, 0).repeat(2, 1)
        out = np.where(q > 0, c / np.maximum(q, 1e-6), up)
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(os.path.join(dst, f'ruang{i}.webp'), quality=90, method=6)
    print(i, 'terisi', round(float(1 - w.mean()) * 100), '%')
