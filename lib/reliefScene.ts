import {
  CatmullRomCurve3, ColorManagement, LinearFilter, LinearMipmapLinearFilter, Mesh, PerspectiveCamera, Plane,
  PlaneGeometry, Raycaster, Scene, ShaderMaterial, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from "three";

// A drone photograph of the pool garden, raised into relief and filled with moving water.
const VERT = /* glsl */ `
uniform sampler2D data;varying vec2 vUv;varying vec3 vW;
void main(){vUv=uv;vec3 p=position;p.y+=texture2D(data,uv).r*.92;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D map,data;uniform float t;uniform vec3 cam,bg;uniform vec3 drops[8];
varying vec2 vUv;varying vec3 vW;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float wv(vec2 q){return n(q*2.6+vec2(t*.35,t*.5))*.55+n(q*6.1-vec2(t*.55,t*.3))*.3+n(q*13.+vec2(-t*.6,t*.9))*.15;}
void main(){
  float m=smoothstep(.35,.75,texture2D(data,vUv).g);
  vec3 c=texture2D(map,vUv).rgb;
  vec3 V=normalize(cam-vW);
  if(m>.01){
    float e=.02,a=wv(vW.xz);
    vec2 g=vec2(wv(vW.xz+vec2(e,0))-a,wv(vW.xz+vec2(0,e))-a)/e;
    for(int i=0;i<8;i++){
      float age=t-drops[i].z;if(age<0.||age>4.)continue;
      vec2 r=vW.xz-drops[i].xy;float l=length(r),f=age*.75;
      g+=normalize(r+1e-4)*sin((l-f)*16.)*exp(-pow((l-f)*3.2,2.))*exp(-age)*2.2;
    }
    vec3 N=normalize(vec3(-g.x*.22,1.,-g.y*.22));
    vec2 ruv=vUv+vec2(N.x,-N.z)*.013;
    vec3 w=texture2D(map,mix(vUv,ruv,step(.5,texture2D(data,ruv).g))).rgb;
    float ca=pow(1.-abs(wv(vW.xz*1.3+g*.05)*2.-1.),7.);
    w+=vec3(.30,.42,.36)*ca*.34;
    float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);
    vec3 R=reflect(-V,N);
    vec3 sky=mix(vec3(.93,.86,.80),vec3(.50,.66,.80),clamp(R.y,0.,1.));
    w=mix(w,sky,clamp(F,0.,.75));
    vec3 L=normalize(vec3(-.55,.62,-.6));
    w+=vec3(1.,.93,.8)*pow(max(dot(R,L),0.),240.)*1.1;
    c=mix(c,w,m);
  }
  vec2 ed=min(vUv,1.-vUv);
  float fade=smoothstep(0.,.03,ed.x)*smoothstep(0.,.05,ed.y);
  float haze=smoothstep(8.,15.,length(cam-vW));
  c=mix(c,bg,haze*.6);
  gl_FragColor=vec4(mix(bg,c,fade),1.);
}`;

const eye = new CatmullRomCurve3([new Vector3(-0.6, 8.9, 1.0), new Vector3(-1.5, 4.5, 4.75), new Vector3(3.8, 4.7, 3.4)]);
const aim = new CatmullRomCurve3([new Vector3(-0.6, 0, 0.55), new Vector3(-0.6, 0, 1.2), new Vector3(4.35, 0, 0.1)]);

export function createRelief(canvas: HTMLCanvasElement, opts: { still: boolean; onReady: () => void }) {
  // The photograph is already display-referred: pass its values straight through.
  ColorManagement.enabled = false;
  const host = canvas.parentElement!;
  const small = innerWidth < 768;
  const renderer = new WebGLRenderer({ canvas, antialias: !small, powerPreference: "high-performance" });
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 60);
  const geo = new PlaneGeometry(16, 9, small ? 240 : 420, small ? 135 : 236);
  geo.rotateX(-Math.PI / 2);
  const bg = new Vector3(0x15 / 255, 0x30 / 255, 0x2a / 255);
  const drops = Array.from({ length: 8 }, () => new Vector3(0, 0, -99));
  const uniforms = {
    map: { value: null as Texture | null },
    data: { value: null as Texture | null },
    t: { value: 20 },
    cam: { value: camera.position },
    bg: { value: bg },
    drops: { value: drops },
  };
  const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
  scene.add(new Mesh(geo, mat));
  renderer.setClearColor(0x15302a);

  let progress = 0, p = 0, raf = 0, visible = false, ready = false, dead = false, di = 0, lastDrop = 0, prev = 0;
  let frames = 0, began = 0, slow = false;
  const ptr = new Vector2(), sway = new Vector2(), look = new Vector3();

  const loader = new TextureLoader();
  Promise.all([loader.loadAsync(small ? "/scene/relief-m.webp" : "/scene/relief.webp"), loader.loadAsync("/scene/relief-data.webp")])
    .then(([photo, relief]) => {
      if (dead) return;
      photo.minFilter = LinearMipmapLinearFilter;
      photo.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      relief.minFilter = relief.magFilter = LinearFilter;
      relief.generateMipmaps = false;
      uniforms.map.value = photo;
      uniforms.data.value = relief;
      ready = true;
      size();
      opts.onReady();
      kick();
    })
    .catch(() => {});

  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.6));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the pool in frame on tall, narrow panels
    camera.fov = camera.aspect < 1.1 ? 42 + (1.1 - camera.aspect) * 26 : 42;
    camera.updateProjectionMatrix();
    if (ready) draw();
  }
  function draw() {
    eye.getPoint(p, camera.position);
    aim.getPoint(p, look);
    camera.position.x += sway.x * 0.6;
    camera.position.z += sway.y * 0.3;
    camera.lookAt(look);
    renderer.render(scene, camera);
  }
  function frame(now: number) {
    raf = 0;
    if (!visible || !ready || dead) return;
    if (frames === 5) began = now;
    // a device that cannot keep up redraws only when the visitor scrolls
    if (++frames === 30 && now - began > 1300) { slow = true; return; }
    const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
    prev = now;
    uniforms.t.value += dt;
    p += (progress - p) * (1 - Math.exp(-dt * 7));
    sway.lerp(ptr, 1 - Math.exp(-dt * 3));
    draw();
    raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (raf || opts.still || slow) return;
    if (frames < 30) frames = 0; // time only unbroken runs
    prev = performance.now();
    raf = requestAnimationFrame(frame);
  }

  const ray = new Raycaster(), ground = new Plane(new Vector3(0, 1, 0), 0), hit = new Vector3();
  const move = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    if (e.type === "pointermove" && uniforms.t.value - lastDrop < 0.18) return;
    lastDrop = uniforms.t.value;
    ray.setFromCamera(new Vector2(ptr.x, -ptr.y), camera);
    if (ray.ray.intersectPlane(ground, hit)) drops[di++ % 8].set(hit.x, hit.z, uniforms.t.value);
  };
  const leave = () => ptr.set(0, 0);
  canvas.addEventListener("pointermove", move, { passive: true });
  canvas.addEventListener("pointerdown", move, { passive: true });
  canvas.addEventListener("pointerleave", leave);
  const ro = new ResizeObserver(size);
  ro.observe(host);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) kick();
  });
  io.observe(host);

  return {
    set(v: number) {
      progress = v;
      if (slow && ready && p !== v) { p = v; draw(); }
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointerleave", leave);
      uniforms.map.value?.dispose();
      uniforms.data.value?.dispose();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
}
