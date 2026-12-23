#!/usr/bin/env python3
"""Builds the still frames for the factory to smart city sequence from the master footage.
usage: python3 scripts/passage-frames.py <master.mp4> [folder of 4K clips named factory.mp4, circuit.mp4 ...]
A clip in the folder replaces that shot; 4K clips are written at up to 3840 wide."""
import os, subprocess, sys, json, shutil
MASTER = sys.argv[1]; CLIPS = sys.argv[2] if len(sys.argv) > 2 else None
# name, start, end, frames, focal x for the phone crop, saturation
SHOTS = [("factory", 8.25, 10.55, 24, .34, .72), ("circuit", 14.2, 16.4, 24, .5, .72), ("sensor", 11.4, 13.5, 1, .74, .5),
         ("control", 26.4, 26.4, 1, .54, .72), ("twin", 21.2, 24.5, 30, .56, .72), ("city", 29.8, 29.8, 1, .45, .8)]
def width(p): return int(subprocess.check_output(["ffprobe","-v","error","-select_streams","v","-show_entries","stream=width","-of","csv=p=0",p]).split()[0].strip(b","))
for d in ("wide", "tall"): shutil.rmtree(f"public/passage/{d}", ignore_errors=True); os.makedirs(f"public/passage/{d}")
for name, a, b, n, fx, sat in SHOTS:
    src = MASTER; own = CLIPS and os.path.join(CLIPS, name + ".mp4")
    if own and os.path.exists(own): src, a, b = own, 0.2, 0.2 + (b - a)
    W = min(3840, width(src)); H = W * 9 // 16; cw = (H * 9 // 16) // 2 * 2
    x0 = int(max(0, min(W - cw, fx * W - cw / 2)))
    grade = f"eq=saturation={sat}:contrast=1.04,colorbalance=rs=-0.03:bs=0.05:bm=0.01,unsharp=5:5:0.35"
    for i in range(n):
        t = a + (b - a) * (i / (n - 1) if n > 1 else 0)
        for d, vf in (("wide", f"scale={W}:{H}:flags=lanczos"), ("tall", f"scale={W}:{H}:flags=lanczos,crop={cw}:{H}:{x0}:0")):
            subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{t:.3f}","-i",src,"-frames:v","1","-vf",vf+","+grade,
                            "-c:v","libwebp","-quality","90" if n == 1 else "84",f"public/passage/{d}/{name}-{i}.webp"], check=True)
