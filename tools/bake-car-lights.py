"""Bake moving car lights onto the glowing roads of the city film.

Per frame: find the road streaks (bright, strongly oriented pixels), estimate
the road direction with a structure tensor, track the camera with optical
flow, and move particles ("cars") along the road + with the camera. Each car
remembers its heading, so traffic runs both ways without flips.
"""
import subprocess
import sys

import cv2
import numpy as np

hero, fly, out = sys.argv[1], sys.argv[2], sys.argv[3]
preview = len(sys.argv) > 4
W, H = 1920, 1080
w, h = 640, 360  # analysis scale
rng = np.random.default_rng(7)


def frames():
    cap = cv2.VideoCapture(hero)
    i = 0
    while True:
        ok, f = cap.read()
        if not ok:
            break
        if 240 <= i <= 360:
            yield cv2.resize(f, (W, H))
        i += 1
    cap = cv2.VideoCapture(fly)
    i = 0
    while True:
        ok, f = cap.read()
        if not ok:
            break
        if i >= 1:
            yield cv2.resize(f, (W, H))
        i += 1


def road_field(small):
    hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
    v = hsv[..., 2].astype(np.float32) / 255
    s = hsv[..., 1].astype(np.float32) / 255
    g = cv2.GaussianBlur(v, (0, 0), 1.0)
    gx = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3)
    jxx = cv2.GaussianBlur(gx * gx, (0, 0), 4)
    jyy = cv2.GaussianBlur(gy * gy, (0, 0), 4)
    jxy = cv2.GaussianBlur(gx * gy, (0, 0), 4)
    theta = 0.5 * np.arctan2(2 * jxy, jxx - jyy)  # gradient angle
    dx, dy = -np.sin(theta), np.cos(theta)  # along the streak
    coh = np.sqrt((jxx - jyy) ** 2 + 4 * jxy**2) / (jxx + jyy + 1e-4)
    mask = (v > 0.42) & (s > 0.25) & (coh > 0.45)
    mask = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 1.5)
    return dx, dy, mask


COLORS = np.array([[215, 240, 255], [70, 70, 255], [60, 150, 255], [255, 255, 255]], np.float32)
N = 650
px = np.zeros(N, np.float32)
py = np.zeros(N, np.float32)
hx = np.zeros(N, np.float32)
hy = np.zeros(N, np.float32)
age = np.zeros(N, np.float32)
life = np.zeros(N, np.float32)
spd = np.zeros(N, np.float32)
col = np.zeros(N, np.int32)
alive = np.zeros(N, bool)

ff = None
if not preview:
    ff = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "24",
         "-i", "-", "-an", "-c:v", "libx264", "-crf", "12", "-preset", "medium", "-pix_fmt", "yuv420p", out],
        stdin=subprocess.PIPE,
    )

prev_gray = None
for n, frame in enumerate(frames()):
    small = cv2.resize(frame, (w, h), interpolation=cv2.INTER_AREA)
    gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    dx, dy, mask = road_field(small)
    if prev_gray is None:
        flow = np.zeros((h, w, 2), np.float32)
    else:
        flow = cv2.calcOpticalFlowFarneback(prev_gray, gray, None, 0.5, 3, 21, 3, 5, 1.1, 0)
    prev_gray = gray

    # respawn dead cars on road pixels
    dead = np.flatnonzero(~alive)
    if dead.size:
        ys, xs = np.nonzero(mask > 0.6)
        if xs.size:
            pick = rng.integers(0, xs.size, dead.size)
            px[dead] = xs[pick] + rng.random(dead.size)
            py[dead] = ys[pick] + rng.random(dead.size)
            sgn = np.where(rng.random(dead.size) < 0.5, -1.0, 1.0)
            ix, iy = xs[pick], ys[pick]
            hx[dead] = dx[iy, ix] * sgn
            hy[dead] = dy[iy, ix] * sgn
            age[dead] = 0
            life[dead] = rng.uniform(14, 40, dead.size)
            spd[dead] = rng.uniform(1.6, 3.2, dead.size)
            col[dead] = rng.choice(4, dead.size, p=[0.4, 0.3, 0.2, 0.1])
            alive[dead] = True

    ix = np.clip(px.astype(int), 0, w - 1)
    iy = np.clip(py.astype(int), 0, h - 1)
    ddx, ddy = dx[iy, ix], dy[iy, ix]
    flip = ddx * hx + ddy * hy < 0
    ddx = np.where(flip, -ddx, ddx)
    ddy = np.where(flip, -ddy, ddy)
    hx, hy = ddx, ddy
    fx, fy = flow[iy, ix, 0], flow[iy, ix, 1]
    camspeed = np.hypot(fx, fy)
    step = spd * (1 + 0.35 * camspeed)
    ox, oy = px.copy(), py.copy()
    px += fx + hx * step
    py += fy + hy * step
    age += 1

    ix = np.clip(px.astype(int), 0, w - 1)
    iy = np.clip(py.astype(int), 0, h - 1)
    off = (px < 0) | (px >= w) | (py < 0) | (py >= h) | (mask[iy, ix] < 0.35) | (np.hypot(px - ox, py - oy) > 18) | (age > life)
    show = alive & ~off & (age > 1)

    layer = np.zeros((H, W, 3), np.float32)
    k = W / w
    fade = np.minimum(1, np.minimum(age / 4, (life - age) / 4)).clip(0, 1)
    for i in np.flatnonzero(show):
        c = COLORS[col[i]] * fade[i]
        head = (int(px[i] * k), int(py[i] * k))
        tail = (int((px[i] - hx[i] * 7) * k), int((py[i] - hy[i] * 7) * k))
        cv2.line(layer, tail, head, (c * 0.35).tolist(), 3, cv2.LINE_AA)
        cv2.circle(layer, head, 4, c.tolist(), -1, cv2.LINE_AA)
    alive &= ~off

    # Car dots only on the aerial view: fade them out as the camera reaches street level.
    street = min(1.0, max(0.0, (184 - n) / 16))
    glow = (layer + cv2.GaussianBlur(layer, (0, 0), 7) * 1.6) * street
    outf = np.clip(frame.astype(np.float32) + glow * 0.85, 0, 255).astype(np.uint8)
    if preview:
        if n in (20, 60, 100, 180, 260):
            cv2.imwrite(f"{out}_{n}.jpg", outf)
    else:
        ff.stdin.write(outf.tobytes())

if ff:
    ff.stdin.close()
    ff.wait()
print("frames", n + 1)
