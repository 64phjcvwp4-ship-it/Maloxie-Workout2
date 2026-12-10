import React, { useEffect, useRef } from 'react';

export interface SilkBackdropProps {
  baseColor?: string;
  silkColor?: string;
  highlightColor?: string;
  lightMode?: boolean;
  speed?: number;
  scale?: number;
  noiseIntensity?: number;
  rotation?: number;
  className?: string;
}

const VERTEX = `#version 300 es
layout(location = 0) in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_speed;
uniform float u_scale;
uniform float u_noise;
uniform float u_rotation;
uniform vec3 u_baseColor;
uniform vec3 u_silkColor;
uniform vec3 u_highlightColor;
uniform float u_lightMode;
uniform vec2 u_pointer;

in vec2 v_uv;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec2 rotateUV(vec2 uv, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c) * uv;
}

void main() {
  vec2 aspect = vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
  vec2 centered = (v_uv - 0.5) * aspect;
  vec2 uv = rotateUV(centered + u_pointer * 0.035, u_rotation) * u_scale;

  float t = u_time * u_speed * 0.28;
  vec2 p = uv * 2.2;
  p.y -= t * 0.45;
  p.x += sin(p.y * 1.1 + t * 0.6) * 0.35;

  float wave = sin(
    p.x * 2.4 +
    p.y * 1.45 +
    cos(p.x * 1.3 - p.y * 1.8 + t * 0.9) * 1.85 +
    sin(p.y * 2.2 + t * 0.7) * 0.95
  );

  float fold = 0.5 + 0.5 * sin(wave * 1.45 + noise(p * 1.4 + t * 0.2) * 1.15);
  float silkRibbon = smoothstep(0.18, 0.92, fold);
  float crest = pow(smoothstep(0.58, 1.0, fold), 2.4);

  vec2 glowCenter = vec2(0.0, 0.16);
  float distToEmblem = length(centered - glowCenter);
  float emblemGlow = exp(-distToEmblem * distToEmblem * 2.6);

  float arcRadius = length((centered - vec2(0.0, -0.62)) * vec2(0.68, 1.04));
  float arcBand = exp(-pow((arcRadius - 0.68) * 3.8, 2.0));
  float horizonAura = arcBand * (0.58 + 0.42 * silkRibbon);

  float radial = length((v_uv - 0.5) * vec2(1.12, 1.06));
  vec3 col;

  if (u_lightMode > 0.5) {
    col = mix(u_baseColor, u_silkColor, silkRibbon * (0.45 + 0.32 * emblemGlow) + horizonAura * 0.48);
    col = mix(col, u_highlightColor, crest * (0.16 + 0.18 * emblemGlow) + horizonAura * 0.14);
    col = mix(col, mix(u_baseColor, u_silkColor, 0.35), smoothstep(0.45, 1.15, radial) * 0.32);
  } else {
    float vignette = 1.0 - smoothstep(0.36, 1.15, radial) * 0.68;
    col = mix(u_baseColor, u_silkColor, silkRibbon * (0.38 + 0.44 * emblemGlow) + horizonAura * 0.44);
    col += u_highlightColor * crest * (0.10 + 0.18 * emblemGlow);
    col += u_highlightColor * horizonAura * 0.16;
    col += u_silkColor * emblemGlow * 0.16;
    col *= vignette;
  }

  float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * (0.014 * u_noise);
  col = clamp(col + grain, 0.0, 1.0);

  fragColor = vec4(col, 1.0);
}`;

function hexToVec3(hex: string, fallback: [number, number, number]): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) / 255,
      parseInt(clean[1] + clean[1], 16) / 255,
      parseInt(clean[2] + clean[2], 16) / 255,
    ];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  }
  return fallback;
}

export const SilkBackdrop: React.FC<SilkBackdropProps> = ({
  baseColor = '#ffffff',
  silkColor = '#efecf9',
  highlightColor = '#fdeee6',
  lightMode = true,
  speed = 1.0,
  scale = 1.15,
  noiseIntensity = 1.0,
  rotation = 0.28,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    const program = vs && fs ? gl.createProgram() : null;
    if (!vs || !fs || !program) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const vao = gl.createVertexArray();
    const buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const locs = {
      res: gl.getUniformLocation(program, 'u_resolution'),
      time: gl.getUniformLocation(program, 'u_time'),
      speed: gl.getUniformLocation(program, 'u_speed'),
      scale: gl.getUniformLocation(program, 'u_scale'),
      noise: gl.getUniformLocation(program, 'u_noise'),
      rotation: gl.getUniformLocation(program, 'u_rotation'),
      base: gl.getUniformLocation(program, 'u_baseColor'),
      silk: gl.getUniformLocation(program, 'u_silkColor'),
      highlight: gl.getUniformLocation(program, 'u_highlightColor'),
      lightMode: gl.getUniformLocation(program, 'u_lightMode'),
      pointer: gl.getUniformLocation(program, 'u_pointer'),
    };

    const baseVec = hexToVec3(baseColor, [1.0, 1.0, 1.0]);
    const silkVec = hexToVec3(silkColor, [0.937, 0.925, 0.976]);
    const hiVec = hexToVec3(highlightColor, [0.992, 0.933, 0.902]);

    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let raf = 0;
    let resizeRaf = 0;
    let lastDraw = 0;
    const start = performance.now();

    const resize = () => {
      const cap = window.innerWidth < 768 ? 0.85 : 1.0;
      const dpr = Math.min(window.devicePixelRatio || 1, cap);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const scheduleResize = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        resize();
      });
    };

    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.ty = 1 - (e.clientY / Math.max(1, window.innerHeight)) * 2;
    };

    const render = (now: number) => {
      raf = 0;
      if (document.hidden) return;
      if (lastDraw && now - lastDraw < 32 && !reduce) {
        raf = requestAnimationFrame(render);
        return;
      }
      lastDraw = now;
      const elapsed = reduce ? 1.5 : (now - start) * 0.001;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(locs.res, canvas.width, canvas.height);
      gl.uniform1f(locs.time, elapsed);
      gl.uniform1f(locs.speed, speed);
      gl.uniform1f(locs.scale, scale);
      gl.uniform1f(locs.noise, noiseIntensity);
      gl.uniform1f(locs.rotation, rotation);
      gl.uniform3f(locs.base, baseVec[0], baseVec[1], baseVec[2]);
      gl.uniform3f(locs.silk, silkVec[0], silkVec[1], silkVec[2]);
      gl.uniform3f(locs.highlight, hiVec[0], hiVec[1], hiVec[2]);
      gl.uniform1f(locs.lightMode, lightMode ? 1.0 : 0.0);
      gl.uniform2f(locs.pointer, pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!reduce && !document.hidden) {
        raf = requestAnimationFrame(render);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !raf) {
        lastDraw = 0;
        raf = requestAnimationFrame(render);
      }
    };

    resize();
    const ro = new ResizeObserver(scheduleResize);
    ro.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, [baseColor, highlightColor, lightMode, noiseIntensity, rotation, scale, silkColor, speed]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_48%,rgba(239,95,24,0.08)_0%,rgba(239,236,249,0.75)_46%,#ffffff_86%)] ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};

export default SilkBackdrop;
