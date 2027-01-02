"""把图标四角的白色外圈挖成透明，并重建各端图标文件。

源图 resources/icon-512.png 的圆角外区域是 RGB(254,254,254) 且 alpha≈220，
在深色桌面/任务栏上就表现为“图标四周一圈白点”。这里从四角做白色泛洪，
把连通的白色区域 alpha 置 0，再从修好的母版重新导出各尺寸。
"""
import os
import shutil
from collections import deque

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "resources", "icon-512.png")
BACKUP = os.path.join(ROOT, ".tmp_icons_backup")


def is_white(px, thr=200):
    return px[0] >= thr and px[1] >= thr and px[2] >= thr


def clear_white_corners(im):
    """从四角泛洪，去掉与边缘连通的白色区域。"""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    seen = bytearray(w * h)
    q = deque()
    for sy, sx in ((0, 0), (0, w - 1), (h - 1, 0), (h - 1, w - 1)):
        q.append((sx, sy))
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= h:
            continue
        idx = y * w + x
        if seen[idx]:
            continue
        seen[idx] = 1
        if not is_white(px[x, y]):
            continue
        px[x, y] = (0, 0, 0, 0)
        q.append((x + 1, y))
        q.append((x - 1, y))
        q.append((x, y + 1))
        q.append((x, y - 1))
    return im


def backup(rel):
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p):
        return
    dst = os.path.join(BACKUP, rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copy2(p, dst)


def rel(p):
    return os.path.relpath(p, ROOT).replace("\\", "/")


def main():
    master = clear_white_corners(Image.open(SRC))
    master.save(SRC)
    print("fixed", rel(SRC))

    # 原生尺寸的其它源文件，同样处理
    for f, box in (("resources/icon.png", (1024, 1024)),
                   ("resources/icon-master-1024.png", None)):
        p = os.path.join(ROOT, f)
        if not os.path.exists(p):
            continue
        backup(f)
        if box:
            img = master.resize(box, Image.LANCZOS)
        else:
            img = clear_white_corners(Image.open(p))
        img.save(p)
        print("fixed", f)

    # 安卓 mipmap：CI 里是直接 cp 这三个文件，这里按各自现有尺寸重建
    dens = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
    for d, size in dens.items():
        base = os.path.join(ROOT, "resources", "android", "mipmap-" + d)
        for name in ("ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"):
            p = os.path.join(base, name)
            if not os.path.exists(p):
                continue
            backup(rel(p))
            master.resize((size, size), Image.LANCZOS).save(p)
            print("fixed", rel(p))

    # 网页图标
    for f, size in (("public/favicon.png", 64), ("public/apple-touch-icon.png", 180)):
        p = os.path.join(ROOT, f)
        if not os.path.exists(p):
            continue
        backup(f)
        master.resize((size, size), Image.LANCZOS).save(p)
        print("fixed", f)

    # 桌面端（Tauri）图标
    tauri = os.path.join(ROOT, "src-tauri", "icons")
    if os.path.isdir(tauri):
        for f, size in (("32x32.png", 32), ("128x128.png", 128),
                        ("128x128@2x.png", 256), ("icon.png", 512)):
            p = os.path.join(tauri, f)
            if not os.path.exists(p):
                continue
            backup(rel(p))
            master.resize((size, size), Image.LANCZOS).save(p)
            print("fixed", rel(p))
        ico = os.path.join(tauri, "icon.ico")
        if os.path.exists(ico):
            backup(rel(ico))
            master.resize((256, 256), Image.LANCZOS).save(
                ico, sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
            print("fixed", rel(ico))

    # Electron 图标
    for f in ("electron/build/icon.png", "electron/build/icon.ico", "build/icon.png"):
        p = os.path.join(ROOT, f)
        if not os.path.exists(p):
            continue
        backup(f)
        if f.endswith(".ico"):
            master.resize((256, 256), Image.LANCZOS).save(
                p, sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
        else:
            master.resize((512, 512), Image.LANCZOS).save(p)
        print("fixed", f)


if __name__ == "__main__":
    main()
