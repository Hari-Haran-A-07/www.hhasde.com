"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export interface AsteroidBeltParams {
  ink?: string;
  background?: string;
  stipple?: "dither" | "halftone" | "solid";
  levels?: number;
  center?: [number, number];
  size?: number;
  beltShadow?: number;
  stars?: number;
  speed?: number;
}

export interface AsteroidBeltPlanetProps {
  params?: AsteroidBeltParams;
  interactive?: boolean;
  shatter?: boolean;
  reform?: number;
  rocks?: number;
  height?: string;
  className?: string;
  children?: React.ReactNode;
}

interface ShatterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  size: number;
  alpha: number;
  phase: number;
}

interface ShatteredBlock {
  el: HTMLElement;
  originalOpacity: string;
  particles: ShatterParticle[];
  shatteredAt: number;
  reformed: boolean;
}

interface ThrownAsteroid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  radius: number;
  trail: Array<{ x: number; y: number }>;
  alive: boolean;
}

const PLANET_VERTEX = `
varying vec3 vNormalWorld;
varying vec3 vPosLocal;
varying vec3 vViewPos;

void main() {
  vPosLocal = position;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vNormalWorld = normalize(mat3(modelMatrix) * normal);
  vec4 mvPos = viewMatrix * worldPos;
  vViewPos = -mvPos.xyz;
  gl_Position = projectionMatrix * mvPos;
}
`;

const PLANET_FRAGMENT = `
precision highp float;

varying vec3 vNormalWorld;
varying vec3 vPosLocal;
varying vec3 vViewPos;

uniform vec3 uInk;
uniform vec3 uBackground;
uniform vec3 uLightDir;
uniform vec3 uRingNormal;
uniform float uBeltShadow;
uniform float uLevels;
uniform int uStipple;
uniform float uTime;

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(
      mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
      mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x),
      f.y
    ),
    mix(
      mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
      mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x),
      f.y
    ),
    f.z
  );
}

float bayer4(vec2 coord) {
  int x = int(mod(coord.x, 4.0));
  int y = int(mod(coord.y, 4.0));
  int idx = y * 4 + x;
  if (idx == 0) return 0.0 / 16.0;
  if (idx == 1) return 8.0 / 16.0;
  if (idx == 2) return 2.0 / 16.0;
  if (idx == 3) return 10.0 / 16.0;
  if (idx == 4) return 12.0 / 16.0;
  if (idx == 5) return 4.0 / 16.0;
  if (idx == 6) return 14.0 / 16.0;
  if (idx == 7) return 6.0 / 16.0;
  if (idx == 8) return 3.0 / 16.0;
  if (idx == 9) return 11.0 / 16.0;
  if (idx == 10) return 1.0 / 16.0;
  if (idx == 11) return 9.0 / 16.0;
  if (idx == 12) return 15.0 / 16.0;
  if (idx == 13) return 7.0 / 16.0;
  if (idx == 14) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

void main() {
  vec3 N = normalize(vNormalWorld);
  vec3 L = normalize(uLightDir);
  vec3 V = normalize(vViewPos);

  float ndotl = max(dot(N, L), 0.0);

  // Subtle zonal bands & crater noise across the planet sphere
  vec3 p = normalize(vPosLocal);
  float bands = sin(p.y * 14.0 + noise3(p * 3.8) * 2.4) * 0.5 + 0.5;
  float craters = noise3(p * 9.5) * 0.6 + noise3(p * 19.0) * 0.4;
  float surfaceTone = mix(0.78, 1.08, bands * 0.55 + craters * 0.45);

  // Belt shadow projected onto the sphere along the light ray
  vec3 R = normalize(uRingNormal);
  float rayDotR = dot(L, R);
  float shadowFactor = 1.0;
  if (abs(rayDotR) > 0.02) {
    float tHit = -dot(N, R) / rayDotR;
    if (tHit > 0.0) {
      vec3 hitPoint = N + L * tHit;
      float ringDist = length(hitPoint);
      float inRing = smoothstep(1.62, 1.85, ringDist) * (1.0 - smoothstep(3.15, 3.45, ringDist));
      float gap = 1.0 - 0.55 * exp(-pow((ringDist - 2.45) * 7.0, 2.0));
      float ringStreak = 0.65 + 0.35 * sin(ringDist * 34.0 + uTime * 0.05);
      shadowFactor = 1.0 - uBeltShadow * inRing * gap * ringStreak * 0.72;
    }
  }

  // Atmospheric rim crescent
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);
  float rim = fresnel * (0.28 + 0.72 * smoothstep(-0.2, 0.6, dot(N, L)));

  float lum = ndotl * surfaceTone * shadowFactor + rim * 0.52;
  lum = clamp(lum, 0.0, 1.0);

  float inkMask = 0.0;
  if (uStipple == 2) {
    inkMask = lum;
  } else if (uStipple == 1) {
    vec2 cell = fract(gl_FragCoord.xy / 4.0) - 0.5;
    float d = length(cell);
    inkMask = step(d, sqrt(lum) * 0.58);
  } else {
    float levels = max(2.0, uLevels);
    float scaled = lum * levels;
    float baseLevel = floor(scaled);
    float frac = scaled - baseLevel;
    float threshold = bayer4(gl_FragCoord.xy);
    float quantized = (baseLevel + step(threshold, frac)) / levels;
    float pixelThreshold = bayer4(gl_FragCoord.xy + vec2(1.0, 2.0));
    inkMask = step(pixelThreshold * 0.88 + 0.06, quantized);
  }

  vec3 finalColor = mix(uBackground, uInk, inkMask);
  gl_FragColor = vec4(finalColor, 1.0);
}
`;

const ASTEROID_VERTEX = `
attribute float aShade;

varying vec3 vNormalEye;
varying float vShade;

void main() {
  vShade = aShade;
  mat4 mv = modelViewMatrix * instanceMatrix;
  vNormalEye = normalize(mat3(mv) * normal);
  gl_Position = projectionMatrix * mv * vec4(position, 1.0);
}
`;

const ASTEROID_FRAGMENT = `
precision highp float;

varying vec3 vNormalEye;
varying float vShade;

uniform vec3 uInk;
uniform vec3 uBackground;
uniform vec3 uLightEye;

float bayer4(vec2 coord) {
  int x = int(mod(coord.x, 4.0));
  int y = int(mod(coord.y, 4.0));
  int idx = y * 4 + x;
  if (idx == 0) return 0.0 / 16.0;
  if (idx == 1) return 8.0 / 16.0;
  if (idx == 2) return 2.0 / 16.0;
  if (idx == 3) return 10.0 / 16.0;
  if (idx == 4) return 12.0 / 16.0;
  if (idx == 5) return 4.0 / 16.0;
  if (idx == 6) return 14.0 / 16.0;
  if (idx == 7) return 6.0 / 16.0;
  if (idx == 8) return 3.0 / 16.0;
  if (idx == 9) return 11.0 / 16.0;
  if (idx == 10) return 1.0 / 16.0;
  if (idx == 11) return 9.0 / 16.0;
  if (idx == 12) return 15.0 / 16.0;
  if (idx == 13) return 7.0 / 16.0;
  if (idx == 14) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

void main() {
  float ndotl = max(dot(normalize(vNormalEye), normalize(uLightEye)), 0.0);
  float lum = clamp((0.16 + ndotl * 0.88) * vShade, 0.0, 1.0);
  float threshold = bayer4(gl_FragCoord.xy);
  float bit = step(threshold * 0.92 + 0.04, lum);
  vec3 col = mix(uBackground, uInk, bit);
  gl_FragColor = vec4(col, 1.0);
}
`;

const STAR_VERTEX = `
attribute float aAlpha;
varying float vAlpha;

void main() {
  vAlpha = aAlpha;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = 1.6;
  gl_Position = projectionMatrix * mv;
}
`;

const STAR_FRAGMENT = `
precision mediump float;
varying float vAlpha;
uniform vec3 uInk;

void main() {
  gl_FragColor = vec4(uInk, vAlpha);
}
`;

export function AsteroidBeltPlanet({
  params,
  interactive = true,
  shatter = true,
  reform = 9000,
  rocks,
  height = "100svh",
  className = "",
  children,
}: AsteroidBeltPlanetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const webglCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const ink = params?.ink ?? "#f49cbb";
  const background = params?.background ?? "#000000";
  const stipple = params?.stipple ?? "dither";
  const levels = params?.levels ?? 4;
  const centerX = params?.center?.[0] ?? 0.68;
  const centerY = params?.center?.[1] ?? 0.48;
  const sizeScale = params?.size ?? 0.94;
  const beltShadow = params?.beltShadow ?? 0.85;
  const starFactor = params?.stars ?? 1.2;
  const speedFactor = params?.speed ?? 1;

  useEffect(() => {
    const container = containerRef.current;
    const glCanvas = webglCanvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!container || !glCanvas || !overlayCanvas) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const overlayCtx = overlayCanvas.getContext("2d");

    let width = container.clientWidth || window.innerWidth;
    let heightPx = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({
      canvas: glCanvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, heightPx, false);
    renderer.setClearColor(new THREE.Color(background), 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / heightPx, 0.1, 180);
    camera.position.set(0, 0, 12.2);

    const systemGroup = new THREE.Group();
    scene.add(systemGroup);

    const applyResponsiveFraming = () => {
      width = container.clientWidth || window.innerWidth;
      heightPx = container.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      renderer.setPixelRatio(dpr);
      renderer.setSize(width, heightPx, false);

      overlayCanvas.width = Math.max(1, Math.floor(width * dpr));
      overlayCanvas.height = Math.max(1, Math.floor(heightPx * dpr));
      if (overlayCtx) {
        overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      camera.aspect = width / Math.max(1, heightPx);
      camera.updateProjectionMatrix();

      // Position system according to normalized screen center [centerX, centerY]
      const isNarrow = width < 768;
      const targetCx = isNarrow ? 0.58 : centerX;
      const targetCy = isNarrow ? 0.34 : centerY;
      const dist = camera.position.z;
      const halfH = Math.tan((camera.fov * Math.PI) / 360) * dist;
      const halfW = halfH * camera.aspect;

      const worldX = (targetCx * 2 - 1) * halfW;
      const worldY = (1 - targetCy * 2) * halfH;
      systemGroup.position.set(worldX, worldY, 0);

      const responsiveScale = isNarrow ? sizeScale * 0.68 : sizeScale;
      systemGroup.scale.setScalar(responsiveScale);
    };

    const inkColor = new THREE.Color(ink);
    const bgColor = new THREE.Color(background);
    const lightWorld = new THREE.Vector3(-0.78, 0.56, 0.62).normalize();

    // Planet sphere with Bayer dithered shader & belt shadow
    const planetGroup = new THREE.Group();
    planetGroup.rotation.order = "ZXY";
    planetGroup.rotation.z = -0.34;
    planetGroup.rotation.x = 0.28;
    systemGroup.add(planetGroup);

    const planetGeo = new THREE.SphereGeometry(1.32, 72, 72);
    const stippleInt = stipple === "solid" ? 2 : stipple === "halftone" ? 1 : 0;
    const planetMat = new THREE.ShaderMaterial({
      vertexShader: PLANET_VERTEX,
      fragmentShader: PLANET_FRAGMENT,
      uniforms: {
        uInk: { value: inkColor },
        uBackground: { value: bgColor },
        uLightDir: { value: lightWorld.clone() },
        uRingNormal: { value: new THREE.Vector3(0, 1, 0) },
        uBeltShadow: { value: beltShadow },
        uLevels: { value: levels },
        uStipple: { value: stippleInt },
        uTime: { value: 0 },
      },
    });
    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    planetGroup.add(planetMesh);

    // Asteroid belt instanced mesh
    const isMobileInit = width < 768;
    const maxRocks = rocks ?? (isMobileInit ? 2600 : 5400);
    const rockGeo = new THREE.IcosahedronGeometry(1, 0);
    const shadeAttr = new Float32Array(maxRocks);
    rockGeo.setAttribute(
      "aShade",
      new THREE.InstancedBufferAttribute(shadeAttr, 1)
    );

    const rockMat = new THREE.ShaderMaterial({
      vertexShader: ASTEROID_VERTEX,
      fragmentShader: ASTEROID_FRAGMENT,
      uniforms: {
        uInk: { value: inkColor },
        uBackground: { value: bgColor },
        uLightEye: {
          value: lightWorld
            .clone()
            .transformDirection(camera.matrixWorldInverse)
            .normalize(),
        },
      },
    });

    const asteroidMesh = new THREE.InstancedMesh(rockGeo, rockMat, maxRocks);
    asteroidMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    planetGroup.add(asteroidMesh);

    // Precompute asteroid orbital parameters
    const rockRadius = new Float32Array(maxRocks);
    const rockAngle = new Float32Array(maxRocks);
    const rockSpeed = new Float32Array(maxRocks);
    const rockY = new Float32Array(maxRocks);
    const rockScaleX = new Float32Array(maxRocks);
    const rockScaleY = new Float32Array(maxRocks);
    const rockScaleZ = new Float32Array(maxRocks);
    const rockRotX = new Float32Array(maxRocks);
    const rockRotY = new Float32Array(maxRocks);
    const rockSpinX = new Float32Array(maxRocks);
    const rockSpinY = new Float32Array(maxRocks);

    for (let i = 0; i < maxRocks; i++) {
      // Multi-ring distribution with a clear orbital gap around r ~ 2.95
      const band = Math.random();
      let r: number;
      if (band < 0.48) {
        r = 1.92 + Math.pow(Math.random(), 0.85) * 0.92;
      } else if (band < 0.88) {
        r = 3.04 + Math.pow(Math.random(), 1.1) * 1.15;
      } else {
        r = 4.25 + Math.random() * 0.9;
      }

      rockRadius[i] = r;
      rockAngle[i] = Math.random() * Math.PI * 2;
      rockSpeed[i] = (0.34 / Math.pow(r, 1.35)) * (0.85 + Math.random() * 0.3);
      rockY[i] = (Math.random() - 0.5) * (0.08 + (r - 1.8) * 0.045);

      const baseSize =
        band > 0.88
          ? 0.014 + Math.random() * 0.025
          : 0.018 + Math.pow(Math.random(), 2.2) * 0.052;
      rockScaleX[i] = baseSize * (0.7 + Math.random() * 0.7);
      rockScaleY[i] = baseSize * (0.55 + Math.random() * 0.65);
      rockScaleZ[i] = baseSize * (0.7 + Math.random() * 0.7);

      rockRotX[i] = Math.random() * Math.PI * 2;
      rockRotY[i] = Math.random() * Math.PI * 2;
      rockSpinX[i] = (Math.random() - 0.5) * 1.4;
      rockSpinY[i] = (Math.random() - 0.5) * 1.4;
    }

    // Starfield dome
    const starCount = Math.max(120, Math.round(750 * starFactor));
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    const starAlphas = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 46;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 28;
      starPositions[i * 3 + 2] = -12 - Math.random() * 28;
      starAlphas[i] = 0.16 + Math.random() * 0.62;
    }
    starGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(starPositions, 3)
    );
    starGeo.setAttribute("aAlpha", new THREE.BufferAttribute(starAlphas, 1));
    const starMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX,
      fragmentShader: STAR_FRAGMENT,
      uniforms: {
        uInk: { value: inkColor },
      },
      transparent: true,
      depthWrite: false,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    applyResponsiveFraming();

    // Interactive tilt, asteroid grab/throw & DOM shatter state
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;

    let interactionMode: "none" | "tilt" | "grab" = "none";
    let dragStartX = 0;
    let dragStartY = 0;
    let baseTiltX = 0;
    let baseTiltY = 0;

    let grabbedX = 0;
    let grabbedY = 0;
    let grabVelX = 0;
    let grabVelY = 0;
    let lastSampleTime = 0;
    let hoverOverBelt = false;

    const projectiles: ThrownAsteroid[] = [];
    const shatteredMap = new Map<HTMLElement, ShatteredBlock>();

    const dummyObj = new THREE.Object3D();
    const ringNormalTmp = new THREE.Vector3();
    const planetCenterScreen = new THREE.Vector3();

    const getPlanetScreenCenter = () => {
      planetCenterScreen.set(0, 0, 0).applyMatrix4(systemGroup.matrixWorld);
      planetCenterScreen.project(camera);
      return {
        x: (planetCenterScreen.x * 0.5 + 0.5) * width,
        y: (-planetCenterScreen.y * 0.5 + 0.5) * heightPx,
      };
    };

    const isPointNearBelt = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const lx = clientX - rect.left;
      const ly = clientY - rect.top;
      const center = getPlanetScreenCenter();
      const dx = lx - center.x;
      const dy = ly - center.y;
      const dist = Math.hypot(dx, dy);
      const minBelt = Math.min(width, heightPx) * 0.14;
      const maxBelt = Math.min(width, heightPx) * 0.52;
      return dist >= minBelt && dist <= maxBelt;
    };

    const sampleTextParticles = (
      el: HTMLElement,
      impactX: number,
      impactY: number
    ): ShatterParticle[] => {
      const containerRect = container.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const styles = window.getComputedStyle(el);

      const offscreen = document.createElement("canvas");
      const w = Math.max(1, Math.ceil(elRect.width));
      const h = Math.max(1, Math.ceil(elRect.height));
      offscreen.width = w;
      offscreen.height = h;
      const ctx = offscreen.getContext("2d");
      if (!ctx) return [];

      const fontSize = parseFloat(styles.fontSize) || 24;
      const lineHeightRaw = parseFloat(styles.lineHeight);
      const lineHeight = Number.isFinite(lineHeightRaw)
        ? lineHeightRaw
        : fontSize * 1.15;

      ctx.fillStyle = ink;
      ctx.font = `${styles.fontWeight} ${styles.fontSize} ${styles.fontFamily}`;
      ctx.textBaseline = "top";

      const text = (el.innerText || el.textContent || "").trim();
      const words = text.split(/\s+/);
      const lines: string[] = [];
      let currentLine = "";

      for (const word of words) {
        const test = currentLine ? `${currentLine} ${word}` : word;
        if (ctx.measureText(test).width > w + 2 && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = test;
        }
      }
      if (currentLine) lines.push(currentLine);

      const uppercase = styles.textTransform === "uppercase";
      lines.forEach((line, idx) => {
        ctx.fillText(uppercase ? line.toUpperCase() : line, 0, idx * lineHeight);
      });

      const img = ctx.getImageData(0, 0, w, h).data;
      const step = Math.max(3, Math.round(fontSize / 11));
      const particles: ShatterParticle[] = [];

      const offsetLeft = elRect.left - containerRect.left;
      const offsetTop = elRect.top - containerRect.top;

      for (let py = 0; py < h; py += step) {
        for (let px = 0; px < w; px += step) {
          const alpha = img[(py * w + px) * 4 + 3];
          if (alpha > 85) {
            const worldPx = offsetLeft + px;
            const worldPy = offsetTop + py;
            const dx = worldPx - impactX;
            const dy = worldPy - impactY;
            const dist = Math.hypot(dx, dy) + 12;
            const blast = Math.min(18, 260 / dist) * (0.7 + Math.random() * 0.8);
            const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.9;

            particles.push({
              x: worldPx,
              y: worldPy,
              vx: Math.cos(angle) * blast,
              vy: Math.sin(angle) * blast - Math.random() * 2.4,
              homeX: worldPx,
              homeY: worldPy,
              size: Math.max(1.6, step * 0.58),
              alpha: (alpha / 255) * (0.75 + Math.random() * 0.25),
              phase: Math.random() * Math.PI * 2,
            });
          }
        }
      }

      // Cap per-element particle budget to keep 60fps smooth
      if (particles.length > 460) {
        const stride = Math.ceil(particles.length / 460);
        return particles.filter((_, idx) => idx % stride === 0);
      }
      return particles;
    };

    const shatterElement = (el: HTMLElement, impactX: number, impactY: number) => {
      if (!shatter || motionQuery.matches || shatteredMap.has(el)) return;
      const particles = sampleTextParticles(el, impactX, impactY);
      if (particles.length === 0) return;

      const originalOpacity = el.style.opacity;
      el.style.transition = "opacity 90ms ease";
      el.style.opacity = "0";

      shatteredMap.set(el, {
        el,
        originalOpacity,
        particles,
        shatteredAt: performance.now(),
        reformed: false,
      });
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive || motionQuery.matches) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button, [data-no-grab]")) return;

      const rect = container.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;

      if (shatter && isPointNearBelt(e.clientX, e.clientY)) {
        interactionMode = "grab";
        grabbedX = lx;
        grabbedY = ly;
        grabVelX = 0;
        grabVelY = 0;
        lastSampleTime = performance.now();
      } else {
        interactionMode = "tilt";
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        baseTiltX = targetTiltX;
        baseTiltY = targetTiltY;
      }

      container.style.cursor = "grabbing";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || motionQuery.matches) return;
      const rect = container.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;

      if (interactionMode === "grab") {
        const now = performance.now();
        const dt = Math.max(8, now - lastSampleTime);
        const instVx = ((lx - grabbedX) / dt) * 16;
        const instVy = ((ly - grabbedY) / dt) * 16;
        grabVelX = grabVelX * 0.45 + instVx * 0.55;
        grabVelY = grabVelY * 0.45 + instVy * 0.55;
        grabbedX = lx;
        grabbedY = ly;
        lastSampleTime = now;
      } else if (interactionMode === "tilt") {
        const dx = (e.clientX - dragStartX) / Math.max(1, width);
        const dy = (e.clientY - dragStartY) / Math.max(1, heightPx);
        targetTiltY = Math.max(-0.85, Math.min(0.85, baseTiltY + dx * 2.2));
        targetTiltX = Math.max(-0.55, Math.min(0.55, baseTiltX + dy * 1.6));
      } else {
        const target = e.target as HTMLElement | null;
        if (target && target.closest("a, button")) {
          container.style.cursor = "pointer";
          hoverOverBelt = false;
        } else {
          hoverOverBelt = shatter && isPointNearBelt(e.clientX, e.clientY);
          container.style.cursor = hoverOverBelt ? "grab" : "default";
        }
      }
    };

    const releaseGrab = () => {
      if (interactionMode === "grab") {
        const speed = Math.hypot(grabVelX, grabVelY);
        const launchVx = speed > 1.8 ? grabVelX * 1.35 : -14;
        const launchVy = speed > 1.8 ? grabVelY * 1.35 : 5;
        projectiles.push({
          x: grabbedX,
          y: grabbedY,
          vx: Math.max(-34, Math.min(34, launchVx)),
          vy: Math.max(-34, Math.min(34, launchVy)),
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.28,
          radius: 9,
          trail: [],
          alive: true,
        });
      }
      interactionMode = "none";
      container.style.cursor = hoverOverBelt ? "grab" : "default";
    };

    // Allow clicking directly on a [data-shatter] text element as an accessible fallback
    const onDoubleClick = (e: MouseEvent) => {
      if (!interactive || !shatter || motionQuery.matches) return;
      const target = (e.target as HTMLElement | null)?.closest(
        "[data-shatter]"
      ) as HTMLElement | null;
      if (target && container.contains(target)) {
        const rect = container.getBoundingClientRect();
        shatterElement(target, e.clientX - rect.left, e.clientY - rect.top);
      }
    };

    let isInView = true;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    let lastTime = performance.now();
    let simTime = 0;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInView = Boolean(entry && entry.isIntersecting);
        syncLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      lastTime = performance.now();
      syncLoop();
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!isInView || !isTabVisible) return;

      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const reduced = motionQuery.matches;
      const effectiveSpeed = reduced ? 0 : speedFactor;
      simTime += dt * effectiveSpeed;

      // Smooth damped tilt spring
      currentTiltX += (targetTiltX - currentTiltX) * 0.08;
      currentTiltY += (targetTiltY - currentTiltY) * 0.08;
      planetGroup.rotation.x = 0.28 + currentTiltX;
      planetGroup.rotation.y = currentTiltY;
      planetMesh.rotation.y = simTime * 0.14;

      // Update belt shadow ring normal in world space
      ringNormalTmp.set(0, 1, 0).applyQuaternion(planetGroup.quaternion).normalize();
      planetMat.uniforms.uRingNormal.value.copy(ringNormalTmp);
      planetMat.uniforms.uTime.value = simTime;

      const activeRockCount = width < 768 ? Math.min(maxRocks, 2600) : maxRocks;
      asteroidMesh.count = activeRockCount;

      const sunLocal = lightWorld
        .clone()
        .applyQuaternion(planetGroup.quaternion.clone().invert())
        .normalize();

      for (let i = 0; i < activeRockCount; i++) {
        const angle = rockAngle[i] + simTime * rockSpeed[i];
        const r = rockRadius[i];
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        const y = rockY[i];

        dummyObj.position.set(x, y, z);
        dummyObj.rotation.set(
          rockRotX[i] + simTime * rockSpinX[i],
          rockRotY[i] + simTime * rockSpinY[i],
          0
        );
        dummyObj.scale.set(rockScaleX[i], rockScaleY[i], rockScaleZ[i]);
        dummyObj.updateMatrix();
        asteroidMesh.setMatrixAt(i, dummyObj.matrix);

        // Compute planetary shadow behind the sphere away from light vector
        const proj = x * sunLocal.x + y * sunLocal.y + z * sunLocal.z;
        const perpSq = x * x + y * y + z * z - proj * proj;
        const inPlanetShadow = proj < 0 && perpSq < 1.32 * 1.32;
        shadeAttr[i] = inPlanetShadow ? 0.22 : 1.0;
      }

      asteroidMesh.instanceMatrix.needsUpdate = true;
      (rockGeo.attributes.aShade as THREE.InstancedBufferAttribute).needsUpdate =
        true;

      renderer.render(scene, camera);

      // 2D Interactive Overlay: Grabbed Asteroid, Projectiles, Shattered Typography Dust
      if (overlayCtx) {
        overlayCtx.clearRect(0, 0, width, heightPx);
        const beltCenter = getPlanetScreenCenter();

        // Draw grabbed rock reticle and trajectory guide
        if (interactionMode === "grab") {
          overlayCtx.save();
          overlayCtx.strokeStyle = ink;
          overlayCtx.lineWidth = 1;
          overlayCtx.setLineDash([4, 4]);
          overlayCtx.beginPath();
          overlayCtx.moveTo(grabbedX, grabbedY);
          overlayCtx.lineTo(
            grabbedX + grabVelX * 6,
            grabbedY + grabVelY * 6
          );
          overlayCtx.stroke();
          overlayCtx.setLineDash([]);

          overlayCtx.translate(grabbedX, grabbedY);
          overlayCtx.strokeStyle = ink;
          overlayCtx.beginPath();
          overlayCtx.arc(0, 0, 16, 0, Math.PI * 2);
          overlayCtx.stroke();

          overlayCtx.fillStyle = ink;
          overlayCtx.beginPath();
          for (let v = 0; v < 6; v++) {
            const a = (v / 6) * Math.PI * 2 + simTime * 2;
            const rad = v % 2 === 0 ? 8.5 : 6.2;
            if (v === 0) overlayCtx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
            else overlayCtx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          overlayCtx.closePath();
          overlayCtx.fill();
          overlayCtx.restore();
        }

        // Step & render thrown asteroid projectiles
        const containerRect = container.getBoundingClientRect();
        const shatterTargets = Array.from(
          container.querySelectorAll<HTMLElement>("[data-shatter]")
        );

        for (let p = projectiles.length - 1; p >= 0; p--) {
          const proj = projectiles[p];
          proj.trail.push({ x: proj.x, y: proj.y });
          if (proj.trail.length > 14) proj.trail.shift();

          proj.x += proj.vx;
          proj.y += proj.vy;
          proj.angle += proj.spin;

          // Subtle gravitational pull back toward planet center
          const gdx = beltCenter.x - proj.x;
          const gdy = beltCenter.y - proj.y;
          const gDist = Math.hypot(gdx, gdy) + 40;
          proj.vx += (gdx / gDist) * 0.16;
          proj.vy += (gdy / gDist) * 0.16;

          // Check collision with [data-shatter] elements
          for (const el of shatterTargets) {
            if (shatteredMap.has(el)) continue;
            const r = el.getBoundingClientRect();
            const left = r.left - containerRect.left - 8;
            const top = r.top - containerRect.top - 8;
            const right = r.right - containerRect.left + 8;
            const bottom = r.bottom - containerRect.top + 8;

            if (
              proj.x >= left &&
              proj.x <= right &&
              proj.y >= top &&
              proj.y <= bottom
            ) {
              shatterElement(el, proj.x, proj.y);
              proj.vx *= 0.65;
              proj.vy *= 0.65;
            }
          }

          // Render trail & faceted rock
          overlayCtx.save();
          for (let ti = 0; ti < proj.trail.length; ti++) {
            const pt = proj.trail[ti];
            const ratio = (ti + 1) / proj.trail.length;
            overlayCtx.fillStyle = `rgba(244, 156, 187, ${ratio * 0.45})`;
            overlayCtx.fillRect(pt.x - 1.5, pt.y - 1.5, 3, 3);
          }

          overlayCtx.translate(proj.x, proj.y);
          overlayCtx.rotate(proj.angle);
          overlayCtx.fillStyle = ink;
          overlayCtx.beginPath();
          for (let v = 0; v < 7; v++) {
            const a = (v / 7) * Math.PI * 2;
            const rad = proj.radius * (v % 2 === 0 ? 1 : 0.72);
            if (v === 0) overlayCtx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
            else overlayCtx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          overlayCtx.closePath();
          overlayCtx.fill();
          overlayCtx.restore();

          if (
            proj.x < -120 ||
            proj.x > width + 120 ||
            proj.y < -120 ||
            proj.y > heightPx + 120
          ) {
            projectiles.splice(p, 1);
          }
        }

        // Step & render shattered typography dust drifting toward the belt & reforming
        shatteredMap.forEach((block, el) => {
          const elapsed = now - block.shatteredAt;
          const reformStart = Math.max(1200, reform - 1600);
          const isReforming = elapsed >= reformStart;
          let maxError = 0;

          overlayCtx.fillStyle = ink;

          for (let i = 0; i < block.particles.length; i++) {
            const pt = block.particles[i];
            if (!isReforming) {
              // Drift into orbital belt vortex
              const bx = beltCenter.x - pt.x;
              const by = beltCenter.y - pt.y;
              const bDist = Math.hypot(bx, by) + 1;
              const swirlFactor = elapsed > 450 ? 0.16 : 0.03;
              pt.vx += (bx / bDist) * swirlFactor - (by / bDist) * swirlFactor * 0.85;
              pt.vy += (by / bDist) * swirlFactor + (bx / bDist) * swirlFactor * 0.85;
              pt.vx *= 0.96;
              pt.vy *= 0.96;
            } else {
              // Reform back to original typography glyphs
              const hx = pt.homeX - pt.x;
              const hy = pt.homeY - pt.y;
              pt.vx = pt.vx * 0.72 + hx * 0.16;
              pt.vy = pt.vy * 0.72 + hy * 0.16;
              maxError = Math.max(maxError, Math.abs(hx) + Math.abs(hy));
            }

            pt.x += pt.vx;
            pt.y += pt.vy;

            overlayCtx.globalAlpha = pt.alpha;
            overlayCtx.fillRect(pt.x, pt.y, pt.size, pt.size);
          }
          overlayCtx.globalAlpha = 1;

          if (elapsed >= reform && maxError < 1.2) {
            el.style.opacity = block.originalOpacity || "1";
            shatteredMap.delete(el);
          }
        });
      }

      if (!reduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const syncLoop = () => {
      if (isInView && isTabVisible) {
        if (motionQuery.matches) {
          // Render one crisp static frame when reduced-motion is preferred
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
          renderFrame(performance.now());
        } else if (!rafId) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(renderFrame);
        }
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const ro = new ResizeObserver(() => {
      applyResponsiveFraming();
      if (motionQuery.matches) {
        renderFrame(performance.now());
      }
    });
    ro.observe(container);

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", releaseGrab);
    window.addEventListener("pointercancel", releaseGrab);
    container.addEventListener("dblclick", onDoubleClick);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", syncLoop);

    syncLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", releaseGrab);
      window.removeEventListener("pointercancel", releaseGrab);
      container.removeEventListener("dblclick", onDoubleClick);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", syncLoop);

      shatteredMap.forEach((block, el) => {
        el.style.opacity = block.originalOpacity || "1";
      });
      shatteredMap.clear();

      planetGeo.dispose();
      planetMat.dispose();
      rockGeo.dispose();
      rockMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, [
    background,
    beltShadow,
    centerX,
    centerY,
    ink,
    interactive,
    levels,
    reform,
    rocks,
    shatter,
    sizeScale,
    speedFactor,
    starFactor,
    stipple,
  ]);

  return (
    <div
      ref={containerRef}
      style={{ height, backgroundColor: background }}
      className={`relative w-full overflow-hidden select-none ${className}`}
    >
      <canvas
        ref={webglCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full block"
      />
      <canvas
        ref={overlayCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full block z-20"
      />
      <div className="relative z-10 h-full w-full pointer-events-none">
        {children}
      </div>
    </div>
  );
}
