"use client";
import { useEffect, useRef, useState } from "react";

// Depth map gives parallax and moving light, so the photo reads with volume. Idle motion for the portrait: breathing, weight shift and a small head tilt. Feet stay planted.
// Falls back to the still image when motion is reduced or WebGL is unavailable.
const SRC = "/img/mark-cutout.webp";
const VS = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;varying vec2 v;uniform sampler2D img;uniform sampler2D dep;uniform float cam;uniform float t;uniform float asp;
void main(){
  vec2 u=v;
  float up=clamp((.97-u.y)/.97,0.,1.);
  u.x-=(sin(t*.8)*.7+sin(t*.37)*.3)*.022*pow(up,1.6);
  float b=sin(t*1.7);
  float chest=smoothstep(.17,.28,u.y)*(1.-smoothstep(.30,.48,u.y));
  u.x=.5+(u.x-.5)/(1.+.018*b*chest);
  u.y+=.0032*b*(1.-smoothstep(.30,.52,u.y));
  vec2 neck=vec2(.505,.178);
  float a=(sin(t*.55)*.8+sin(t*1.13)*.2)*.05*(1.-smoothstep(.145,.20,u.y));
  vec2 d=(u-neck)*vec2(asp,1.);
  d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;
  u=neck+d/vec2(asp,1.);
  float z=texture2D(dep,u).r;
  u.x+=(z-.45)*cam*.035;
  float zl=texture2D(dep,u-vec2(.02,0.)).r, zr=texture2D(dep,u+vec2(.02,0.)).r;
  float light=(zl-zr)*(.55-cam*.6);
  vec4 c=texture2D(img,u);
  c.rgb*=clamp(.9+.16*z+light*.7,.65,1.3);
  c.rgb=min(c.rgb,vec3(c.a));
  gl_FragColor=c;
}`;

export function LiveFigure() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = cv.getContext("webgl", { premultipliedAlpha: true });
    if (!gl) return;
    let raf = 0, dead = false, seen = true, draw: (ms: number) => void;
    const img = new Image(), depth = new Image();
    let waiting = 2;
    img.onload = depth.onload = () => {
      if (--waiting) return;
      if (dead) return;
      cv.width = img.width; cv.height = img.height; gl.viewport(0, 0, img.width, img.height);
      const prog = gl.createProgram()!;
      for (const [type, code] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
        const s = gl.createShader(type)!; gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s);
      }
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      const texture = (unit: number, source: HTMLImageElement) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      };
      texture(0, img); texture(1, depth);
      gl.uniform1i(gl.getUniformLocation(prog, "dep"), 1);
      const cam = gl.getUniformLocation(prog, "cam");
      gl.uniform1f(gl.getUniformLocation(prog, "asp"), img.width / img.height);
      const t = gl.getUniformLocation(prog, "t");
      draw = (ms) => { gl.uniform1f(cam, parseFloat(cv.parentElement!.style.getPropertyValue("--cam")) || 0); gl.uniform1f(t, ms / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); raf = seen ? requestAnimationFrame(draw) : 0; };
      draw(0); setLive(true);
    };
    img.src = SRC;
    depth.src = "/img/mark-depth.webp";
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && draw) raf = requestAnimationFrame(draw); });
    io.observe(cv.parentElement!);
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return (
    <>
      <canvas ref={ref} className="stage-me" style={{ visibility: live ? "visible" : "hidden" }} />
      {!live && <img src={SRC} alt="" className="stage-me" />}
    </>
  );
}
