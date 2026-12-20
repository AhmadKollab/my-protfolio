// Delivered by Originkit · stack: nextjs · styling: tailwind
// Fibre Arc — Originkit
// Adapted for light or dark backgrounds: strands form a twisted ribbon coloured by a
// 6-stop palette (bands swap sides through the twist, glass fade at the bottom).

import { enableLite } from '@/shared/lite'
import { createContext, watchContext } from '@/shared/webgl'

// Buffer size per CSS pixel, best first. The picture is a soft glow, so the browser stretches it.
const SCALES = [0.5, 0.33]
const FRAME_MS = 1000 / 30
// How long each scale is tried, and the average time between screen refreshes that counts as slow.
const PROBE_MS = 2000
const SLOW_MS = 28
// Slow enough to simplify the whole page. Browsers that save energy refresh every 33 ms, which is fine.
const LITE_MS = 40
// One hiccup (page load, garbage collection) must not decide the result alone.
const MAX_SAMPLE_MS = 100
const MAX_STRANDS = 40
// Electric blue through violet and magenta to hot pink.
const DEFAULT_COLORS = ["#2D00F7", "#6A00F4", "#A100F2", "#BC00DD", "#DB00B6", "#F20089"]

const VERT_SRC = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`

const FRAG_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  uRes;
uniform float uTime;
uniform vec2  uMouse;
uniform float uHover;

uniform vec3  uBg, uHigh, uInk;
uniform vec3  uPal[6];
uniform vec2  uCenter, uRadii;
uniform float uTilt;
uniform float uStrands, uWidth, uTwist, uThin, uComb, uReach, uDir, uGlow;

const float TAU = 6.28318531;

float sat(float x){ return clamp(x, 0.0, 1.0); }
float pw(float x, float e){ return pow(max(x, 1e-5), e); }
float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 34.56); return fract(p.x * p.y); }

// Palette: 6 stops from the \`colors\` prop, blended smoothly across 0..1.
vec3 spectrum(float h){
  h = clamp(h, 0.0, 1.0) * 5.0;
  float f = fract(h); f = f * f * (3.0 - 2.0 * f);
  if (h < 1.0) return mix(uPal[0], uPal[1], f);
  if (h < 2.0) return mix(uPal[1], uPal[2], f);
  if (h < 3.0) return mix(uPal[2], uPal[3], f);
  if (h < 4.0) return mix(uPal[3], uPal[4], f);
  return mix(uPal[4], uPal[5], h >= 5.0 ? 1.0 : f);
}
// Palette runs across the ribbon, with a slow shimmer travelling along it.
float hue(float a01, float th, float t){ return 0.06 + 0.88 * a01 + 0.04 * sin(th * 3.0 - t * 0.4); }

void main(){
  float ar = uRes.x / max(uRes.y, 1.0);
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (uv - 0.5) * vec2(ar, 1.0);
  float t = uTime;
  float px = 1.0 / uRes.y;

  float cs = cos(uDir), sn = sin(uDir);
  mat2 rot = mat2(cs, sn, -sn, cs);
  vec2 q  = rot * p;
  vec2 pm = q - rot * ((uMouse - 0.5) * vec2(ar, 1.0));
  vec2 ps = q - normalize(pm + vec2(1e-5)) * uComb * 0.10 * sat(uHover)
            * exp(-dot(pm, pm) / max(uReach * uReach, 1e-4));

  // Centreline: a tilted ellipse (a ring seen in perspective).
  float ct = cos(uTilt), st = sin(uTilt);
  vec2 e = ps - uCenter;
  e = vec2(ct * e.x + st * e.y, -st * e.x + ct * e.y);
  float k0 = length(e / uRadii), k1 = length(e / (uRadii * uRadii));
  float d0 = k0 * (k0 - 1.0) / max(k1, 1e-4);     // signed distance to centreline
  float th = atan(e.y / uRadii.y, e.x / uRadii.x); // position along the ring

  // Ribbon half-width, with a waist where the ribbon twists.
  float node = 1.0 + 0.03 * sin(t * 0.3);
  float u_ = th - node;
  float side = smoothstep(-0.5, 0.5, u_);        // same slope both sides: no kink at the twist
  float tw = sin(clamp(mix(0.75, 1.5, side) * uTwist * u_, -1.5708, 1.5708));   // gentler slope: a longer, smoother twist
  float waist = sqrt(tw * tw + 0.3);   // keeps ~55% width at the twist
  float turn = tw / waist;               // smooth -1..1: colours swap sides through the twist
  float half_ = 0.5 * uWidth * mix(1.0, 1.25, side) * (1.0 + 0.6 * sat(uCenter.y + 0.5 - ps.y)) * waist / 1.14;   // normalise so full width stays the same away from the twist
  float across = clamp(d0 / half_, -1.0, 1.0);

  // Glassy toward the bottom of the ring.
  float vis = mix(0.10, 1.0, smoothstep(uCenter.y + 0.15 * uRadii.y, uCenter.y + 0.73 * uRadii.y, ps.y));

  // Band body
  float inside = 1.0 - smoothstep(half_ - 1.5 * px, half_ + 1.5 * px, abs(d0));
  float a01 = 0.5 + 0.5 * across * turn;
  vec3 body = mix(spectrum(hue(a01, th, t)), uHigh, 0.12);
  float rim = smoothstep(0.72, 1.0, abs(across));
  body = mix(body, body * 0.45, rim * 0.55);
  body = mix(body, uHigh, 0.35 * pw(1.0 - abs(across - 0.25), 6.0));   // soft sheen band

  vec3 col = uBg;
  col = mix(col, mix(uBg, uInk, 0.14), inside * (1.0 - vis) * 0.35);    // clear-glass tint where faded
  col = mix(col, body, inside * 0.9 * vis);
  col = mix(col, mix(uBg, uInk, 0.38), inside * rim * (1.0 - vis) * 0.5);   // glass edges

  // Fibres
  float core = 0.0, lines = 0.0;
  vec3 fcol = vec3(0.0), lcol = vec3(0.0);
  for(int i = 0; i < ${MAX_STRANDS}; i++){
    float fi = float(i);
    float on = sat(uStrands - fi);
    float f = fi / max(uStrands - 1.0, 1.0);
    float jit = hash21(vec2(fi, 1.7));
    float o = (f - 0.5) * 2.0 * half_ * (0.94 + 0.06 * jit) + 0.003 * sin(t * 0.5 + fi + th * 2.0);
    float dd = abs(d0 - o);
    float w = uThin * (0.0007 + 0.0016 * jit);
    float c = on * pw(w / (w + dd), 3.2);
    core += c;
    vec3 sc = spectrum(hue(0.5 + (f - 0.5) * turn, th, t));
    fcol += c * sc;
    // Sharp filament for the glow mode; every other strand is brighter for variety.
    float wl = 0.0009 * uThin;
    float l = on * pw(wl / (wl + dd), 2.6) * (0.35 + 0.65 * step(0.45, jit));
    lines += l;
    lcol += l * sc;
  }
  fcol /= max(core, 1e-4);
  float fa = sat(core * 0.16 / (1.0 + core * 0.06)) * mix(0.35, 1.0, vis);
  col = mix(col, mix(fcol * 0.7, uHigh, 0.35 * sat(core * 0.15 - 0.3)), fa);

  // Glow for dark backgrounds: a soft halo around the ribbon plus hot fibre cores,
  // added on top like the original Fibre Arc. Off when uGlow is 0.
  float outside = max(abs(d0) - half_, 0.0);
  float gw = 0.05 * (0.6 + 0.4 * uGlow);
  float halo = pw(gw / (gw + outside), 1.6) * (1.0 - 0.75 * inside);
  float bloom = pw(0.16 / (0.16 + outside), 2.0);   // wide, faint outer bloom
  vec3 hcol = spectrum(hue(0.5 + 0.5 * sign(d0) * turn, th, t));
  float gv = mix(0.25, 1.0, vis);
  lcol /= max(lines, 1e-4);
  col += uGlow * gv * (hcol * halo * 0.85
                     + hcol * bloom * 0.18
                     + body * inside * 0.35                       // body lit from within
                     + fcol * sat(core * 0.05) * 0.35
                     + mix(lcol, uHigh, 0.45 * sat(lines - 0.6)) * sat(lines * 0.9) * 0.35);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
    const sh = gl.createShader(type)
    if (!sh) return null
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error("FibreArc shader:", gl.getShaderInfoLog(sh))
        gl.deleteShader(sh)
        return null
    }
    return sh
}

function parseColor(input: string | undefined, fb: [number, number, number]): [number, number, number] {
    if (!input) return fb
    const str = String(input).trim()
    if (str.charAt(0) === "#") {
        let hex = str.slice(1)
        if (hex.length === 3 || hex.length === 4) {
            hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2]
        }
        if (hex.length >= 6) {
            const r = parseInt(hex.slice(0, 2), 16)
            const g = parseInt(hex.slice(2, 4), 16)
            const b = parseInt(hex.slice(4, 6), 16)
            if (!isNaN(r) && !isNaN(g) && !isNaN(b)) return [r / 255, g / 255, b / 255]
        }
        return fb
    }
    const m = str.match(/[\d.]+/g)
    if (m && m.length >= 3) {
        return [
            Math.min(255, parseFloat(m[0])) / 255,
            Math.min(255, parseFloat(m[1])) / 255,
            Math.min(255, parseFloat(m[2])) / 255,
        ]
    }
    return fb
}

function num(v: unknown, fb: number): number {
    return typeof v === "number" && isFinite(v) ? v : fb
}

function clampN(v: number, lo: number, hi: number): number {
    return v < lo ? lo : v > hi ? hi : v
}

type BundleGroup = {
    width?: number
    twist?: number
    thickness?: number
    comb?: number
}
const BUNDLE_DEFAULTS: Required<BundleGroup> = { width: 26, twist: 100, thickness: 100, comb: 170 }

export interface FibreArcSettings {
    background: string
    ink: string
    glow: number
}

function resolveValues({ background, ink, glow }: FibreArcSettings): Record<string, number | string> {
    const {
        highlight = "#FFFFFF",
        colors = DEFAULT_COLORS,
        density = 40,
        speed = 100,
        direction = 0,
        hover = 120,
        reach = 23,
        centerX = 46.1,
        centerY = 99.7,
        radiusX = 98.1,
        radiusY = 67.9,
        tilt = 37.9,
    } = {} as Record<string, never>

    return {
        background,
        ink,
        highlight,
        colors: colors.join("|"),
        glow: clampN(num(glow, 0), 0, 150) / 100,
        density: clampN(num(density, 40), 4, MAX_STRANDS),
        speed: clampN(num(speed, 50), 0, 100) / 50,
        direction: (clampN(num(direction, 0), 0, 360) * Math.PI) / 180,
        hover: clampN(num(hover, 100), 0, 200) / 100,
        reach: clampN(num(reach, 30), 5, 100) / 100,
        centerX: num(centerX, 46.1) / 100,
        centerY: num(centerY, 99.7) / 100,
        radiusX: clampN(num(radiusX, 98.1), 5, 400) / 100,
        radiusY: clampN(num(radiusY, 67.9), 5, 400) / 100,
        tilt: (num(tilt, 37.9) * Math.PI) / 180,
        bwidth: clampN(num(BUNDLE_DEFAULTS.width, 26), 2, 80) / 100,
        twist: clampN(num(BUNDLE_DEFAULTS.twist, 100), 0, 300) / 100,
        thickness: clampN(num(BUNDLE_DEFAULTS.thickness, 100), 20, 400) / 100,
        comb: clampN(num(BUNDLE_DEFAULTS.comb, 170), 0, 400) / 100,
    }
}

export class FibreArcEngine {
    private readonly values: Record<string, number | string>
    private readonly pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, on: 0, onTarget: 0 }
    private readonly cleanup: (() => void) | undefined
    private paused = false
    private resume: (() => void) | undefined
    private pause: (() => void) | undefined

    /** `onRestored` runs when a lost context is back; the engine must then be replaced. */
    constructor(
        private readonly container: HTMLElement,
        settings: FibreArcSettings,
        private readonly onRestored: () => void,
    ) {
        this.values = resolveValues(settings)
        this.cleanup = this.mount()
    }

    dispose(): void {
        this.cleanup?.()
    }

    /** Freezes the current frame, for example while a window covers the page. */
    setPaused(paused: boolean): void {
        if (paused === this.paused) return
        this.paused = paused
        if (paused) this.pause?.()
        else this.resume?.()
    }

    private mount(): (() => void) | undefined {
        const canvas = document.createElement("canvas")
        canvas.className = "absolute inset-0 w-full h-full block"
        canvas.setAttribute("aria-hidden", "true")
        const gl = createContext(canvas, "webgl", {
            antialias: false,
            alpha: false,
            depth: false,
            preserveDrawingBuffer: false,
        })
        if (!gl) return

        const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC)
        const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
        if (!vs || !fs) return
        const prog = gl.createProgram()
        if (!prog) return
        gl.attachShader(prog, vs)
        gl.attachShader(prog, fs)
        gl.linkProgram(prog)
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            console.error("FibreArc link:", gl.getProgramInfoLog(prog))
            return
        }
        gl.useProgram(prog)

        const buf = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        const posLoc = gl.getAttribLocation(prog, "a_pos")
        gl.enableVertexAttribArray(posLoc)
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

        const u = (name: string) => gl.getUniformLocation(prog, name)
        const uRes = u("uRes"), uTime = u("uTime"), uMouse = u("uMouse"), uHover = u("uHover")
        const uCenter = u("uCenter"), uRadii = u("uRadii"), uWidth = u("uWidth")

        // Uniforms that never change keep their value, so they are set once.
        const v = this.values
        gl.uniform3fv(u("uBg"), parseColor(v.background as string, [0.933, 0.933, 0.933]))
        gl.uniform3fv(u("uHigh"), parseColor(v.highlight as string, [1, 1, 1]))
        gl.uniform3fv(u("uInk"), parseColor(v.ink as string, [0, 0, 0]))
        const pal = (v.colors as string).split("|")
        const palette = new Float32Array(18)
        for (let i = 0; i < 6; i++) palette.set(parseColor(pal[Math.min(i, pal.length - 1)], [1, 1, 1]), i * 3)
        gl.uniform3fv(u("uPal"), palette)
        gl.uniform1f(u("uGlow"), v.glow as number)
        gl.uniform1f(u("uStrands"), v.density as number)
        gl.uniform1f(u("uReach"), v.reach as number)
        gl.uniform1f(u("uDir"), v.direction as number)
        gl.uniform1f(u("uTilt"), v.tilt as number)
        gl.uniform1f(u("uTwist"), v.twist as number)
        gl.uniform1f(u("uThin"), v.thickness as number)
        gl.uniform1f(u("uComb"), v.comb as number)

        let raf = 0
        let still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        let level = 0
        let probing = true
        let probeTime = 0
        let probeFrames = 0
        let lastTick = 0
        let lastDraw = 0
        let clock = 0

        const draw = () => {
            const ptr = this.pointer
            gl.uniform1f(uTime, clock)
            gl.uniform2f(uMouse, ptr.x, 1 - ptr.y)
            gl.uniform1f(uHover, Math.min(1, ptr.on) * (v.hover as number))
            gl.drawArrays(gl.TRIANGLES, 0, 3)
        }

        // Resizing clears the canvas, so every resize draws a frame.
        const resize = () => {
            const bw = Math.max(1, Math.round((canvas.clientWidth || 1200) * SCALES[level]))
            const bh = Math.max(1, Math.round((canvas.clientHeight || 800) * SCALES[level]))
            canvas.width = bw
            canvas.height = bh
            gl.viewport(0, 0, bw, bh)
            const ar = bw / bh
            gl.uniform2f(uRes, bw, bh)
            gl.uniform2f(uCenter, ((v.centerX as number) - 0.5) * ar, 0.5 - (v.centerY as number))
            // Portrait frames only: shrink the whole ring evenly so it keeps its shape and fits the width.
            // Landscape frames keep full size and let the legs run off the sides.
            const fit = ar >= 1 ? 1 : Math.min(1, (ar * 0.47) / ((v.radiusX as number) + (v.bwidth as number) / 2))
            gl.uniform2f(uRadii, (v.radiusX as number) * fit, (v.radiusY as number) * fit)
            gl.uniform1f(uWidth, (v.bwidth as number) * fit)
            draw()
        }

        /** Lowers the quality if the page is slow, and stops the loop if that was not enough. */
        const probe = (elapsed: number) => {
            probeTime += Math.min(elapsed, MAX_SAMPLE_MS)
            probeFrames++
            if (probeTime < PROBE_MS) return
            const average = probeTime / probeFrames
            const slow = average > SLOW_MS
            probeTime = probeFrames = 0
            if (!slow) {
                probing = false
            } else if (level < SCALES.length - 1) {
                level++
                resize()
            } else {
                still = true
                if (average > LITE_MS) enableLite()
            }
        }

        const tick = (now: number) => {
            if (probing && lastTick) probe(now - lastTick)
            lastTick = now
            if (still) return
            raf = requestAnimationFrame(tick)
            // Refreshes never land exactly on the interval, hence the small tolerance.
            if (now - lastDraw < FRAME_MS - 2) return
            const dt = Math.min(0.05, (now - lastDraw) / 1000)
            lastDraw = now
            clock = (clock + dt * (v.speed as number)) % 3600

            const ptr = this.pointer
            const k = 1 - Math.exp(-6 * dt)
            ptr.on += (ptr.onTarget - ptr.on) * k
            ptr.x += ((ptr.onTarget > 0 ? ptr.tx : 0.5) - ptr.x) * k
            ptr.y += ((ptr.onTarget > 0 ? ptr.ty : 0.5) - ptr.y) * k
            draw()
        }

        this.pause = () => cancelAnimationFrame(raf)
        this.resume = () => {
            cancelAnimationFrame(raf)
            lastTick = 0
            if (!still) raf = requestAnimationFrame(tick)
        }

        // Listen on window so the pointer still combs the fibres under the text/nav overlay.
        const track = (e: PointerEvent) => {
            const r = canvas.getBoundingClientRect()
            if (r.width <= 0 || r.height <= 0) return
            const x = (e.clientX - r.left) / r.width
            const y = (e.clientY - r.top) / r.height
            const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1
            this.pointer.tx = clampN(x, 0, 1)
            this.pointer.ty = clampN(y, 0, 1)
            this.pointer.onTarget = inside ? 1 : 0
        }
        const onLeave = () => {
            this.pointer.onTarget = 0
        }

        window.addEventListener("pointermove", track)
        document.addEventListener("pointerleave", onLeave)
        const unwatch = watchContext(canvas, {
            onLost: () => {
                this.pause?.()
                this.resume = undefined
                canvas.style.visibility = "hidden"
            },
            onRestored: this.onRestored,
        })
        this.container.append(canvas)
        const observer = new ResizeObserver(resize)
        observer.observe(canvas)
        resize()
        this.resume()

        return () => {
            cancelAnimationFrame(raf)
            this.pause = this.resume = undefined
            observer.disconnect()
            unwatch()
            window.removeEventListener("pointermove", track)
            document.removeEventListener("pointerleave", onLeave)
            gl.getExtension('WEBGL_lose_context')?.loseContext();
            canvas.remove()
        }
    }
}
