"use client";

import React, { useEffect, useRef, useState } from "react";
import "./swarm-cursor.css";

export type SwarmClickEffect = "burst" | "ripple" | "none";
export type SwarmIdleMode = "roam" | "orbit" | "still";
export type SwarmShape = "dot" | "ring" | "square";

export interface SwarmCursorProps {
  children: React.ReactNode;
  color?: string;
  accentColor?: string;
  count?: number;
  depth?: number;
  hideCursor?: boolean;
  idle?: SwarmIdleMode;
  intro?: boolean;
  shape?: SwarmShape;
  size?: number;
  spread?: number;
  swirl?: number;
  tail?: number;
  trail?: number;
  clickEffect?: SwarmClickEffect;
  targets?: string;
  className?: string;
}

interface TargetBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  active: boolean;
}

function hexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace("#", "").trim();
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16) / 255;
    const g = parseInt(cleaned[1] + cleaned[1], 16) / 255;
    const b = parseInt(cleaned[2] + cleaned[2], 16) / 255;
    return [r, g, b];
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16) / 255;
    const g = parseInt(cleaned.slice(2, 4), 16) / 255;
    const b = parseInt(cleaned.slice(4, 6), 16) / 255;
    return [r, g, b];
  }
  return [244 / 255, 156 / 255, 187 / 255];
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertexSrc: string,
  fragmentSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSrc);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

const VERTEX_SHADER = `#version 300 es
precision highp float;

in vec2 aPos;
in float aZ;
in float aAlpha;
in float aSize;
in float aMix;

uniform vec2 uResolution;
uniform float uDpr;
uniform float uDepth;
uniform float uBaseSize;

out float vAlpha;
out float vMix;

void main() {
  vec2 clip = (aPos / uResolution) * 2.0 - 1.0;
  clip.y = -clip.y;
  gl_Position = vec4(clip, 0.0, 1.0);

  float depthScale = mix(1.0, 0.52 + aZ * 0.85, uDepth);
  gl_PointSize = max(1.0, uBaseSize * aSize * depthScale * uDpr);
  vAlpha = aAlpha * mix(0.35, 1.0, aZ);
  vMix = aMix;
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in float vAlpha;
in float vMix;

uniform vec3 uColor;
uniform vec3 uAccent;
uniform int uShape;

out vec4 outColor;

void main() {
  vec2 uv = gl_PointCoord * 2.0 - 1.0;
  float r = length(uv);
  float mask = 1.0;

  if (uShape == 0) {
    mask = 1.0 - smoothstep(0.55, 1.0, r);
  } else if (uShape == 1) {
    float ring = abs(r - 0.62);
    mask = 1.0 - smoothstep(0.16, 0.34, ring);
  } else {
    float edge = max(abs(uv.x), abs(uv.y));
    mask = 1.0 - smoothstep(0.75, 1.0, edge);
  }

  if (mask <= 0.01) discard;
  vec3 col = mix(uColor, uAccent, clamp(vMix, 0.0, 1.0));
  outColor = vec4(col, vAlpha * mask);
}
`;

export function SwarmCursor({
  children,
  color = "#f49cbb",
  accentColor = "#f49cbb",
  count = 850,
  depth = 0.75,
  hideCursor = false,
  idle = "roam",
  intro = true,
  shape = "dot",
  size = 2.4,
  spread = 95,
  swirl = 0.65,
  tail = 0.55,
  trail = 0.6,
  clickEffect = "burst",
  targets = "a, button, [data-swarm-target]",
  className,
}: SwarmCursorProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      return;
    }

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
    if (!program) return;

    const getEffectiveCount = () =>
      window.innerWidth < 768 ? Math.min(count, 350) : count;

    let activeCount = getEffectiveCount();
    const maxCount = Math.max(count, 350);

    // Per-particle CPU simulation buffers (SoA layout for cache locality)
    const px = new Float32Array(maxCount);
    const py = new Float32Array(maxCount);
    const vx = new Float32Array(maxCount);
    const vy = new Float32Array(maxCount);
    const pz = new Float32Array(maxCount);
    const pPhase = new Float32Array(maxCount);
    const pSpeed = new Float32Array(maxCount);
    const pSize = new Float32Array(maxCount);
    const pBaseAlpha = new Float32Array(maxCount);

    // Interleaved GPU vertex buffer: [x, y, z, alpha, size, mix]
    const STRIDE_FLOATS = 6;
    const gpuData = new Float32Array(maxCount * STRIDE_FLOATS);

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const initParticles = (withIntroBurst: boolean) => {
      const cx = viewW * 0.5;
      const cy = viewH * 0.5;
      for (let i = 0; i < maxCount; i++) {
        const angle = (i / maxCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const radius = withIntroBurst
          ? Math.max(viewW, viewH) * (0.25 + Math.random() * 0.45)
          : Math.random() * spread * 1.4;
        px[i] = cx + Math.cos(angle) * radius;
        py[i] = cy + Math.sin(angle) * radius;
        vx[i] = withIntroBurst ? -Math.cos(angle) * (2.5 + Math.random() * 4.5) : 0;
        vy[i] = withIntroBurst ? -Math.sin(angle) * (2.5 + Math.random() * 4.5) : 0;
        pz[i] = 0.15 + Math.random() * 0.85;
        pPhase[i] = Math.random() * Math.PI * 2;
        pSpeed[i] = 0.65 + Math.random() * 0.85;
        pSize[i] = 0.55 + Math.random() * 0.95;
        pBaseAlpha[i] = 0.35 + Math.random() * 0.6;
      }
    };

    initParticles(intro);

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    if (!vao || !vbo) {
      gl.deleteProgram(program);
      return;
    }

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, gpuData.byteLength, gl.DYNAMIC_DRAW);

    const strideBytes = STRIDE_FLOATS * 4;
    const locPos = gl.getAttribLocation(program, "aPos");
    const locZ = gl.getAttribLocation(program, "aZ");
    const locAlpha = gl.getAttribLocation(program, "aAlpha");
    const locSize = gl.getAttribLocation(program, "aSize");
    const locMix = gl.getAttribLocation(program, "aMix");

    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, strideBytes, 0);

    gl.enableVertexAttribArray(locZ);
    gl.vertexAttribPointer(locZ, 1, gl.FLOAT, false, strideBytes, 8);

    gl.enableVertexAttribArray(locAlpha);
    gl.vertexAttribPointer(locAlpha, 1, gl.FLOAT, false, strideBytes, 12);

    gl.enableVertexAttribArray(locSize);
    gl.vertexAttribPointer(locSize, 1, gl.FLOAT, false, strideBytes, 16);

    gl.enableVertexAttribArray(locMix);
    gl.vertexAttribPointer(locMix, 1, gl.FLOAT, false, strideBytes, 20);

    gl.bindVertexArray(null);

    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uDpr = gl.getUniformLocation(program, "uDpr");
    const uDepth = gl.getUniformLocation(program, "uDepth");
    const uBaseSize = gl.getUniformLocation(program, "uBaseSize");
    const uColor = gl.getUniformLocation(program, "uColor");
    const uAccent = gl.getUniformLocation(program, "uAccent");
    const uShape = gl.getUniformLocation(program, "uShape");

    const baseRgb = hexToRgb(color);
    const accentRgb = hexToRgb(accentColor);
    const shapeInt = shape === "ring" ? 1 : shape === "square" ? 2 : 0;

    const resize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(viewW * dpr));
      canvas.height = Math.max(1, Math.floor(viewH * dpr));
      activeCount = getEffectiveCount();
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    let pointerX = viewW * 0.5;
    let pointerY = viewH * 0.5;
    let prevPointerX = pointerX;
    let prevPointerY = pointerY;
    let pointerVelX = 0;
    let pointerVelY = 0;
    let lastMoveTime = intro ? performance.now() - 1200 : performance.now();
    let pointerActive = false;

    const targetBounds: TargetBounds = {
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
      width: 0,
      height: 0,
      active: false,
    };
    let hoveredElement: Element | null = null;

    const updateTargetBounds = () => {
      if (!hoveredElement || !document.contains(hoveredElement)) {
        targetBounds.active = false;
        return;
      }
      const r = hoveredElement.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) {
        targetBounds.active = false;
        return;
      }
      targetBounds.left = r.left;
      targetBounds.top = r.top;
      targetBounds.right = r.right;
      targetBounds.bottom = r.bottom;
      targetBounds.width = r.width;
      targetBounds.height = r.height;
      targetBounds.active = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerActive = true;
      prevPointerX = pointerX;
      prevPointerY = pointerY;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerVelX = (pointerX - prevPointerX) * 0.65;
      pointerVelY = (pointerY - prevPointerY) * 0.65;
      lastMoveTime = performance.now();

      const el = document.elementFromPoint(e.clientX, e.clientY);
      const matched = el ? el.closest(targets) : null;
      if (matched && root.contains(matched)) {
        hoveredElement = matched;
        updateTargetBounds();
      } else {
        hoveredElement = null;
        targetBounds.active = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (clickEffect === "none") return;
      const cx = e.clientX;
      const cy = e.clientY;
      const rootRect = root.getBoundingClientRect();
      if (cy < rootRect.top || cy > rootRect.bottom) return;

      const radius = spread * 2.2;
      const force = clickEffect === "burst" ? 13.5 : 7.5;
      for (let i = 0; i < activeCount; i++) {
        const dx = px[i] - cx;
        const dy = py[i] - cy;
        const dist = Math.hypot(dx, dy) + 0.001;
        if (dist < radius) {
          const falloff = 1 - dist / radius;
          vx[i] += (dx / dist) * force * falloff + (Math.random() - 0.5) * 2.2;
          vy[i] += (dy / dist) * force * falloff + (Math.random() - 0.5) * 2.2;
        }
      }
    };

    const onScroll = () => {
      if (hoveredElement) {
        updateTargetBounds();
      }
    };

    let isInView = false;
    let isTabVisible = !document.hidden;
    let rafId = 0;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInView = Boolean(entry && entry.isIntersecting);
        setIsVisible(isInView);
        syncLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(root);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };

    const step = (now: number) => {
      rafId = 0;
      if (!isInView || !isTabVisible || motionQuery.matches) return;

      const t = now * 0.001;
      const idleElapsed = now - lastMoveTime;
      const isIdle = !pointerActive || idleElapsed > 1800;

      let goalX = pointerX;
      let goalY = pointerY;

      if (isIdle) {
        if (idle === "roam") {
          goalX = viewW * (0.5 + 0.28 * Math.sin(t * 0.52) * Math.cos(t * 0.27));
          goalY = viewH * (0.48 + 0.22 * Math.sin(t * 0.39 + 1.1));
        } else if (idle === "orbit") {
          goalX = pointerX + Math.cos(t * 1.4) * 44;
          goalY = pointerY + Math.sin(t * 1.4) * 44;
        }
      }

      const damping = Math.min(0.94, Math.max(0.78, 0.8 + trail * 0.14));
      const swirlStrength = swirl * 0.42;
      const springK = 0.018 + (1 - trail) * 0.022;
      const hasTarget = targetBounds.active && !isIdle;

      pointerVelX *= 0.88;
      pointerVelY *= 0.88;

      for (let i = 0; i < activeCount; i++) {
        const x = px[i];
        const y = py[i];
        const phase = pPhase[i];
        const spd = pSpeed[i];

        let ax = 0;
        let ay = 0;
        let targetMix = 0;

        if (hasTarget) {
          // Pour particles smoothly around the hovered target's perimeter
          const cx = (targetBounds.left + targetBounds.right) * 0.5;
          const cy = (targetBounds.top + targetBounds.bottom) * 0.5;
          const hw = targetBounds.width * 0.5 + 8;
          const hh = targetBounds.height * 0.5 + 8;

          const relX = x - cx;
          const relY = y - cy;

          // Closest point on perimeter box + gentle orbital phase offset
          const clampedX = Math.max(-hw, Math.min(hw, relX));
          const clampedY = Math.max(-hh, Math.min(hh, relY));

          let edgeX = cx + clampedX;
          let edgeY = cy + clampedY;

          // If inside box, project outward onto nearest edge
          if (Math.abs(relX) < hw && Math.abs(relY) < hh) {
            const dxEdge = hw - Math.abs(relX);
            const dyEdge = hh - Math.abs(relY);
            if (dxEdge < dyEdge) {
              edgeX = cx + (relX >= 0 ? hw : -hw);
            } else {
              edgeY = cy + (relY >= 0 ? hh : -hh);
            }
          }

          const dx = edgeX - x;
          const dy = edgeY - y;
          const dist = Math.hypot(dx, dy) + 0.001;

          ax += dx * 0.042 * spd;
          ay += dy * 0.042 * spd;

          // Tangential flow along the card boundary
          const nX = relX / Math.max(1, hw);
          const nY = relY / Math.max(1, hh);
          const tanLen = Math.hypot(nX, nY) + 0.001;
          const tx = -nY / tanLen;
          const ty = nX / tanLen;

          ax += tx * swirlStrength * 2.15 * spd;
          ay += ty * swirlStrength * 2.15 * spd;
          ax += Math.cos(t * 2.2 + phase) * 0.09;
          ay += Math.sin(t * 2.2 + phase) * 0.09;

          targetMix = Math.max(0, 1 - dist / 90);
        } else {
          // Orbit / stream around cursor with curl and trailing inertia
          const orbitRadius = spread * (0.22 + 0.72 * ((i % 17) / 17));
          const orbitAngle = t * (0.65 + spd * 0.55) + phase;
          const tailOffsetX = -pointerVelX * tail * 2.2;
          const tailOffsetY = -pointerVelY * tail * 2.2;

          const destX = goalX + tailOffsetX + Math.cos(orbitAngle) * orbitRadius;
          const destY = goalY + tailOffsetY + Math.sin(orbitAngle) * orbitRadius;

          const dx = destX - x;
          const dy = destY - y;
          ax += dx * springK * spd;
          ay += dy * springK * spd;

          // Tangential swirl relative to cursor
          const cdx = x - goalX;
          const cdy = y - goalY;
          const cDist = Math.hypot(cdx, cdy) + 1.0;
          if (cDist < spread * 1.8) {
            ax += (-cdy / cDist) * swirlStrength * 0.75 * spd;
            ay += (cdx / cDist) * swirlStrength * 0.75 * spd;
          }
          targetMix = Math.max(0, 1 - cDist / (spread * 1.2));
        }

        vx[i] = (vx[i] + ax) * damping;
        vy[i] = (vy[i] + ay) * damping;

        px[i] += vx[i];
        py[i] += vy[i];

        const speedMag = Math.hypot(vx[i], vy[i]);
        const dynamicAlpha = Math.min(
          1,
          pBaseAlpha[i] * (0.55 + Math.min(0.45, speedMag * 0.06))
        );

        const base = i * STRIDE_FLOATS;
        gpuData[base] = px[i];
        gpuData[base + 1] = py[i];
        gpuData[base + 2] = pz[i];
        gpuData[base + 3] = dynamicAlpha;
        gpuData[base + 4] = pSize[i];
        gpuData[base + 5] = targetMix;
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(program);
      gl.uniform2f(uResolution, viewW, viewH);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uDepth, depth);
      gl.uniform1f(uBaseSize, size);
      gl.uniform3f(uColor, baseRgb[0], baseRgb[1], baseRgb[2]);
      gl.uniform3f(uAccent, accentRgb[0], accentRgb[1], accentRgb[2]);
      gl.uniform1i(uShape, shapeInt);

      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferSubData(
        gl.ARRAY_BUFFER,
        0,
        gpuData.subarray(0, activeCount * STRIDE_FLOATS)
      );
      gl.drawArrays(gl.POINTS, 0, activeCount);
      gl.bindVertexArray(null);

      rafId = window.requestAnimationFrame(step);
    };

    const syncLoop = () => {
      if (isInView && isTabVisible && !motionQuery.matches) {
        if (!rafId) {
          rafId = window.requestAnimationFrame(step);
        }
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", syncLoop);

    syncLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", syncLoop);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, [
    accentColor,
    clickEffect,
    color,
    count,
    depth,
    idle,
    intro,
    shape,
    size,
    spread,
    swirl,
    tail,
    targets,
    trail,
  ]);

  return (
    <div
      ref={rootRef}
      data-hide-cursor={hideCursor ? "true" : "false"}
      className={`swarm-cursor-root ${className ?? ""}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="swarm-cursor-canvas"
        data-active={isVisible ? "true" : "false"}
      />
      {children}
    </div>
  );
}
