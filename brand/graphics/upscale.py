"""Enlarge a small photo with an AI upscaler before it goes on a post.

python3 brand/graphics/upscale.py <in> <out.png>

A web photo is often ~600-1300px wide; the post card is 1080x1350, so a
plain stretch posts soft (owner, 8 Dec 2026). EDSR (best, ~1 min for a
620px photo on the cloud machine) for small photos; FSRCNN (instant, a
little better than stretching) when the photo is big enough that EDSR
would take minutes. Models download once to ~/.cache/fullset-sr.
Needs: pip install "opencv-contrib-python-headless<5" (OpenCV 5 can't read
these models).
"""
import os
import subprocess
import sys
import urllib.request

CACHE = os.path.expanduser("~/.cache/fullset-sr")
MODELS = {
    "edsr": ("EDSR_x4.pb", 4, "https://raw.githubusercontent.com/Saafke/EDSR_Tensorflow/master/models/EDSR_x4.pb"),
    "fsrcnn": ("FSRCNN_x3.pb", 3, "https://raw.githubusercontent.com/Saafke/FSRCNN_Tensorflow/master/models/FSRCNN_x3.pb"),
}
EDSR_MAX_PIXELS = 450_000  # about 820x550; bigger takes several minutes on CPU


def ensure_cv2():
    try:
        import cv2  # noqa: F401
        if hasattr(cv2, "dnn_superres") and cv2.__version__.startswith("4."):
            return
    except ImportError:
        pass
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "opencv-contrib-python-headless<5"], check=True)


def main(src, dst):
    ensure_cv2()
    import cv2

    img = cv2.imread(src)
    if img is None:
        raise SystemExit(f"can't read {src}")
    h, w = img.shape[:2]
    name = "edsr" if w * h <= EDSR_MAX_PIXELS else "fsrcnn"
    file, scale, url = MODELS[name]
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, file)
    if not os.path.exists(path):
        urllib.request.urlretrieve(url, path)
    sr = cv2.dnn_superres.DnnSuperResImpl_create()
    sr.readModel(path)
    sr.setModel(name, scale)
    out = sr.upsample(img)
    cv2.imwrite(dst, out)
    print(f"upscaled {w}x{h} -> {out.shape[1]}x{out.shape[0]} with {name.upper()}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
