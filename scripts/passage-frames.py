#!/usr/bin/env python3
"""Builds the footage for the factory to smart city sequence from the master film.
usage: python3 scripts/passage-frames.py <master.mp4> [folder of 4K clips named factory.mp4, circuit.mp4, twin.mp4 ...]
Moving shots become short forward-and-back loops that play natively (so motion is smooth at any scroll speed);
every shot also gets one still, used while loading and when motion is reduced."""
import os, subprocess, sys, shutil
MASTER = sys.argv[1]; CLIPS = sys.argv[2] if len(sys.argv) > 2 else None
# name, start, end (end=None means a still), focal x for the phone crop, saturation
SHOTS = [("factory", 8.25, 10.55, .34, .72), ("circuit", 14.2, 16.4, .5, .72), ("sensor", 11.4, None, .74, .5),
         ("control", 26.4, None, .54, .72), ("twin", 21.2, 24.5, .56, .72), ("city", 29.8, None, .45, .8)]
def width(p): return int(subprocess.check_output(["ffprobe","-v","error","-select_streams","v","-show_entries","stream=width","-of","csv=p=0",p]).split()[0].strip(b","))
def run(*a): subprocess.run(["ffmpeg","-v","error","-y",*a], check=True)
for d in ("wide", "tall"): shutil.rmtree(f"public/passage/{d}", ignore_errors=True); os.makedirs(f"public/passage/{d}")
for name, a, b, fx, sat in SHOTS:
    src = MASTER; own = CLIPS and os.path.join(CLIPS, name + ".mp4")
    if own and os.path.exists(own): src, a, b = own, 0.2, None if b is None else 0.2 + (b - a)
    W = min(3840, width(src)); H = W * 9 // 16; cw = (H * 9 // 16) // 2 * 2
    x0 = int(max(0, min(W - cw, fx * W - cw / 2)))
    grade = f"eq=saturation={sat}:contrast=1.04,colorbalance=rs=-0.03:bs=0.05:bm=0.01,unsharp=5:5:0.35"
    for d, vf in (("wide", f"scale={W}:{H}:flags=lanczos"), ("tall", f"scale={W}:{H}:flags=lanczos,crop={cw}:{H}:{x0}:0")):
        out = f"public/passage/{d}/{name}"
        mid = a if b is None else (a + b) / 2
        run("-ss", f"{mid:.3f}", "-i", src, "-frames:v", "1", "-vf", vf + "," + grade, "-c:v", "libwebp", "-quality", "88", out + ".webp")
        if b is None: continue
        loop = f"[0:v]{vf},{grade},split[f][g];[g]reverse[r];[f][r]concat=n=2,format=yuv420p[v]"
        cut = ["-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", src, "-filter_complex", loop, "-map", "[v]", "-an"]
        run(*cut, "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-movflags", "+faststart", out + ".mp4")
        run(*cut, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "34", "-row-mt", "1", "-cpu-used", "2", out + ".webm")
