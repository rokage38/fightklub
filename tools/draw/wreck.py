"""The wrecked car somebody has just been put into, cut off its plain white paper: python3 wreck.py <picture.png>   writes img/car-wreck.webp"""
import os, sys
import numpy as np, cv2
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'img'); WIDE, HUBS = 1400, (.191, .784)
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')); lum = a.min(-1).astype(np.float32); light = (lum > 118).astype(np.uint8)
# the paper, and the shadow on it, is whatever is light and joined to the edge
n, lab, st, _ = cv2.connectedComponentsWithStats(light, connectivity=4); paper = np.isin(lab, [i for i in np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])) if i])
for i in range(1, n):      # seen under the car, between the wheels but not through their spokes
    if st[i, 4] > 150 and min(abs(_[i][0] / a.shape[1] - q) for q in HUBS) > .055 and st[i, 1] > a.shape[0] * .7: paper |= lab == i
near = cv2.dilate(paper.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; al = np.where(paper, 0, 1).astype(np.float32); edge = near & ~paper; al[edge] = np.clip((200 - lum[edge]) / 140, 0, 1)
c = a.astype(np.float32); k = al[..., None]; c = np.where(edge[..., None], np.clip((c - (1 - k) * 245) / np.maximum(k, .1), 0, 255), c)
n, lab, st, _ = cv2.connectedComponentsWithStats((al > .4).astype(np.uint8)); j = 1 + int(st[1:, 4].argmax()); al[cv2.dilate((lab == j).astype(np.uint8), np.ones((3, 3), np.uint8)) == 0] = 0; x, y, w, h = st[j, :4]
im = Image.fromarray(np.dstack([c, al * 255]).round().astype(np.uint8)[y:y + h, x:x + w]).convert('RGBa').resize((WIDE, round(h * WIDE / w)), Image.LANCZOS).convert('RGBA'); im.save(f'{OUT}/car-wreck.webp', quality=88, method=5); print(im.size)
