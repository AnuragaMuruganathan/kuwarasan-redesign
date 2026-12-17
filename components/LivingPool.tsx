"use client";
import { useEffect, useRef } from "react";

// The hero photograph, with its pool redrawn each frame as moving water.
const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D img,mask;uniform vec2 cover,focus;uniform float t;uniform vec3 drops[8];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float w(vec2 q){return n(q+vec2(t*.22,t*.5))*.6+n(q*2.3-vec2(t*.5,-t*.35))*.3+n(q*5.1+vec2(t*.6,t*.9))*.1;}
void main(){
 vec2 uv=focus+(v-focus)*cover;
 float m=texture2D(mask,uv).r;
 vec3 base=texture2D(img,uv).rgb;
 if(m<.01){gl_FragColor=vec4(base,1.);return;}
 float d=max(uv.y-.615,.004);
 vec2 q=vec2((uv.x-.64)*1.6/d,1.15/d);
 q*=vec2(1.9,2.4);
 float e=.12;float a=w(q);
 vec2 g=vec2(w(q+vec2(e,0))-a,w(q+vec2(0,e))-a)/e;
 float amp=smoothstep(0.,.16,d);
 vec2 off=vec2(g.x*.010,g.y*.016)*(.18+amp);
 float glint=0.;
 for(int i=0;i<8;i++){float age=t-drops[i].z;if(age<0.||age>4.)continue;
  vec2 r=uv-drops[i].xy;r.y*=2.6;r.x*=1.88;float l=length(r);float front=age*.085*(.5+amp);
  float ring=sin((l-front)*150.)*exp(-pow((l-front)*26.,2.))*exp(-age*1.1)*smoothstep(0.,.02,l);
  off+=normalize(r+1e-5)*ring*.007;glint+=ring;}
 vec2 s=uv+off*m;
 float inside=texture2D(mask,s).r;s=mix(uv,s,inside);
 vec3 c=texture2D(img,s).rgb;
 float lum=dot(c,vec3(.3,.59,.11));
 c+=vec3(1.,.82,.72)*(smoothstep(.75,1.5,g.y+g.x*.4)*.12*amp+max(glint,0.)*.10)*(.35+lum);
 gl_FragColor=vec4(mix(base,c,m),1.);}`;

export default function LivingPool() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;
    const host = cv.parentElement!;
    const photo = host.querySelector("img")!;
    let raf = 0, live = true, visible = true, ready = false;
    const mk = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(pr, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
    const U = (k: string) => gl.getUniformLocation(pr, k);
    const uT = U("t"), uC = U("cover"), uF = U("focus"), uD = U("drops");
    const drops = new Float32Array(24).fill(-99);
    let di = 0, last = 0;
    const cover = { x: 1, y: 1 }, focus = { x: 0.5, y: 0.5 };
    const t0 = performance.now();
    const now = () => (performance.now() - t0) / 1000 + 20;

    const load = (src: string) => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
    const tex = (unit: number, im: HTMLImageElement, name: string) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.uniform1i(U(name), unit);
    };
    const size = () => {
      const dpr = Math.min(devicePixelRatio, innerWidth < 768 ? 1 : 1.5), w = host.clientWidth, h = host.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      gl.viewport(0, 0, cv.width, cv.height);
      const ar = w / h, ia = 1920 / 1023;
      cover.x = Math.min(1, ar / ia); cover.y = Math.min(1, ia / ar);
      // mirrors the image's CSS object-position
      const [fx, fy] = getComputedStyle(photo).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
      focus.x = fx; focus.y = fy;
    };
    let frames = 0, began = 0;
    const frame = (ms: number) => {
      raf = 0;
      if (!live || !visible || !ready) return;
      if (frames === 5) began = ms;
      // a device that cannot keep up gets the still photograph instead
      if (++frames === 30 && ms - began > 1300) { live = false; cv.classList.remove("on"); return; }
      gl.uniform1f(uT, now());
      gl.uniform2f(uC, cover.x, cover.y);
      gl.uniform2f(uF, focus.x, focus.y);
      gl.uniform3fv(uD, drops);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (frames < 30) frames = 0; if (!raf) raf = requestAnimationFrame(frame); };
    const drop = (e: PointerEvent) => {
      const t = now();
      if (e.type === "pointermove" && t - last < 0.16) return;
      last = t;
      const r = host.getBoundingClientRect();
      const vx = (e.clientX - r.left) / r.width, vy = (e.clientY - r.top) / r.height;
      drops.set([focus.x + (vx - focus.x) * cover.x, focus.y + (vy - focus.y) * cover.y, t], (di++ % 8) * 3);
    };
    const ro = new ResizeObserver(size);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); });
    const start = async () => {
      await photo.decode().catch(() => {});
      const [a, b] = await Promise.all([load(photo.currentSrc || photo.src), load("/scene/hero-mask.webp")]);
      if (!live) return;
      tex(0, a, "img"); tex(1, b, "mask");
      ready = true; size(); ro.observe(host); io.observe(host); kick();
      cv.classList.add("on");
      host.addEventListener("pointermove", drop, { passive: true });
      host.addEventListener("pointerdown", drop, { passive: true });
    };
    let idle = 0;
    const begin = () => { idle = window.setTimeout(() => start().catch(() => {}), innerWidth < 768 ? 1800 : 500); };
    if (document.readyState === "complete") begin();
    else addEventListener("load", begin, { once: true });
    const lost = (e: Event) => { e.preventDefault(); live = false; cv.classList.remove("on"); };
    cv.addEventListener("webglcontextlost", lost);
    return () => {
      live = false; clearTimeout(idle); removeEventListener("load", begin); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      host.removeEventListener("pointermove", drop); host.removeEventListener("pointerdown", drop);
      cv.removeEventListener("webglcontextlost", lost);
    };
  }, []);
  return <canvas ref={ref} className="pool-canvas" aria-hidden="true" />;
}
