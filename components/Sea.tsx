"use client";

import { useEffect, useRef } from "react";
import "@/styles/sea.css";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// The sea behind the page: one draw call of points, all motion in the vertex shader.
export default function Sea() {
  const ref = useRef<HTMLCanvasElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cv = ref.current!, veil = veilRef.current!;
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = cv.getContext('webgl', {antialias:false, alpha:false, powerPreference:'high-performance'});
    if (!ctx) { document.documentElement.classList.add('no-gl'); return; }
    const gl: WebGLRenderingContext = ctx;
    const off = new AbortController();
    const signal = off.signal;

    const small = innerWidth < 760;
    const NX = small ? 150 : 280, NZ = small ? 110 : 150;   // tuning knob: point count
    const F = 1.5;                                          // focal length, shared with the cursor ray below

    const VS = `
  attribute vec2 a;
  uniform float uT, uAspect, uScroll, uDpr, uOn, uNX;
  uniform vec2 uMouse;
  uniform vec3 uA, uB, uG;
  varying vec3 vCol; varying float vA;
  float hash(float n){ return fract(sin(n*127.1)*43758.5453); }
  void main(){
    float z = 1.2 + pow(a.y,1.5)*33.0;
    float x = a.x*(6.0 + z*1.38);
    float t = uT;
    float y = sin(x*0.55 + t*0.7)*0.34 + sin(z*0.42 - t*0.55)*0.55 + sin((x*0.8+z*0.6)*0.9 + t*1.1)*0.16;
    float d = distance(vec2(x,z), uMouse);
    y += sin(d*2.6 - t*5.0)*exp(-d*0.45)*0.55*uOn;
    float glow = exp(-d*d*0.18)*uOn;

    // messages in flight: a few lanes carry an amber packet toward the camera
    float col = floor((a.x*0.5+0.5)*(uNX-1.0)+0.5);
    float lane = step(0.94, hash(col));
    float z0 = 1.2 + fract(hash(col+7.0) - t*0.05*(0.5+hash(col+3.0)))*33.0;
    float dz = z - z0;
    float packet = lane*(dz > 0.0 ? exp(-dz*0.55) : exp(-dz*dz*6.0))*smoothstep(3.0, 8.0, z);

    float cy = mix(3.0, 1.5, uScroll), ang = mix(0.46, 0.2, uScroll);
    vec3 v = vec3(x, y-cy, z);
    float ca = cos(ang), sa = sin(ang);
    vec3 c = vec3(v.x, v.y*ca + v.z*sa, -v.y*sa + v.z*ca);
    gl_Position = vec4(c.x*${F.toFixed(1)}/uAspect, c.y*${F.toFixed(1)}, 0.0, c.z);
    float h = clamp(y*0.9+0.5, 0.0, 1.0);
    gl_PointSize = min(uDpr*(1.2 + 22.0/c.z)*(0.55 + h*0.9 + glow*1.2 + packet*1.6), 26.0);   // dot size carries the tone, like a halftone print

    vec3 k = mix(uA, uB, h*h);
    k = mix(k, vec3(0.46,0.40,0.77), uScroll*0.3);
    k = mix(k, uG, clamp(glow, 0.0, 1.0)*0.7);
    k = mix(k, vec3(0.88,0.48,0.06), clamp(packet, 0.0, 1.0));
    vCol = k;
    vA = clamp((0.22 + h*0.5 + glow*0.5 + packet*1.6)*exp(-c.z*0.042)*mix(0.3, 1.0, smoothstep(2.0, 9.0, c.z)), 0.0, 0.9);
  }`;
    const FS = `
  precision mediump float;
  varying vec3 vCol; varying float vA;
  void main(){ vec2 q = gl_PointCoord-0.5; float m = smoothstep(0.25, 0.16, dot(q,q)); gl_FragColor = vec4(vCol, m*vA); }`;

    const shaders: WebGLShader[] = [];
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; shaders.push(s); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)!); return s; };
    const pr = gl.createProgram()!;
    try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)!); }
    catch (e) { console.error(e); document.documentElement.classList.add('no-gl'); return; }
    gl.useProgram(pr);

    const pts = new Float32Array(NX*NZ*2);
    for (let j = 0, n = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { pts[n++] = i/(NX-1)*2-1; pts[n++] = j/(NZ-1); }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(pr, n);
    const uT = U('uT'), uAspect = U('uAspect'), uScroll = U('uScroll'), uDpr = U('uDpr'), uOn = U('uOn'), uMouse = U('uMouse');
    gl.uniform1f(U('uNX'), NX);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const setSea = (hex: string, dark: boolean) => { const n = parseInt(hex.slice(1), 16); gl.clearColor((n>>16)/255, (n>>8&255)/255, (n&255)/255, 1);
      gl.uniform3f(U('uA'), ...((dark ? [.30,.42,.36] : [.08,.15,.12]) as [number, number, number])); gl.uniform3f(U('uB'), ...((dark ? [.45,.88,.68] : [.12,.46,.33]) as [number, number, number])); gl.uniform3f(U('uG'), ...((dark ? [.62,.96,.80] : [.10,.50,.36]) as [number, number, number]));
      if (RM) draw(12); };

    let W = 0, H = 0, dpr = 1, scroll = 0;
    function size(){
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W*dpr; cv.height = H*dpr;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform1f(uAspect, W/H); gl.uniform1f(uDpr, dpr);
    }
    function readScroll(){
      const max = document.documentElement.scrollHeight - innerHeight;
      scroll = max > 0 ? clamp(scrollY/max, 0, 1) : 0;
      veil.style.setProperty('--veil', (clamp(scrollY/(innerHeight*0.9), 0, 1)*0.93).toFixed(3));
    }

    // cursor -> point on the water (ray from the camera onto the plane y = 0)
    let px: number | null = null, py = 0, lastMove = -1e9, mx = 0, mz = 9, on = 0.55;
    addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; lastMove = performance.now(); }, {passive:true, signal});
    function aim(t: number){
      let tx: number, tz: number, target: number;
      if (px !== null && performance.now() - lastMove < 2500) {
        const cy = 3.0 + (1.5-3.0)*scroll, ang = 0.46 + (0.2-0.46)*scroll;
        const nx = px/W*2-1, ny = 1-py/H*2, ca = Math.cos(ang), sa = Math.sin(ang);
        const dy = ny/F*ca - sa, dzz = ny/F*sa + ca, dx = nx*(W/H)/F;
        const k = Math.min(cy/Math.max(-dy, 0.03), 40);
        tx = dx*k; tz = dzz*k; target = 1;
      } else {            // nobody is touching the water: a slow wandering ripple keeps it alive
        tx = Math.sin(t*0.31)*5; tz = 9 + Math.cos(t*0.23)*4; target = 0.55;
      }
      mx += (tx-mx)*0.09; mz += (tz-mz)*0.09; on += (target-on)*0.05;
    }
    function draw(t: number){
      aim(t);
      gl.uniform1f(uT, t); gl.uniform1f(uScroll, scroll); gl.uniform1f(uOn, on); gl.uniform2f(uMouse, mx, mz);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, NX*NZ);
    }

    // theme: the colour is whatever --paper currently is
    const root = document.documentElement;
    const theme = () => setSea(getComputedStyle(root).getPropertyValue('--paper').trim(), root.dataset.theme === 'dark');
    const observer = new MutationObserver(theme);
    observer.observe(root, {attributeFilter:['data-theme']});
    theme();

    let raf = 0;
    // the phone took the context away (low memory): show the dotted fallback instead
    cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); root.classList.add('no-gl'); }, {signal});
    const cleanup = () => {
      off.abort(); observer.disconnect(); cancelAnimationFrame(raf);
      gl.deleteBuffer(buf); gl.deleteProgram(pr); shaders.forEach(s => gl.deleteShader(s));
      veil.style.removeProperty('--veil');
    };

    size(); readScroll();
    addEventListener('scroll', readScroll, {passive:true, signal});
    if (RM) {                         // reduced motion: one still frame of the same sea
      draw(12); addEventListener('resize', () => { size(); draw(12); }, {signal});
      return cleanup;
    }
    addEventListener('resize', size, {signal});
    (function loop(now: number){ if (!document.hidden) draw(now/1000); raf = requestAnimationFrame(loop); })(0);
    return cleanup;
  }, []);

  return (
    <>
      <canvas id="sea" aria-hidden="true" ref={ref} />
      <div className="sky" />
      <div className="veil" ref={veilRef} />
    </>
  );
}
