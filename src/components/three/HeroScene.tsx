"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, Stars } from "@react-three/drei";
import * as THREE from "three";
import { mulberry32 } from "@/lib/random";
import { useTheme } from "@/lib/theme";

export type HeroSceneProps = {
  progress?: React.MutableRefObject<number>;
  compact?: boolean;
};

const DARK_PALETTE = {
  cyan: "#22D3EE",
  emerald: "#34D399",
  violet: "#A78BFA",
  obsidian: "#060911",
  metalBase: "#10192B",
  metalWing: "#15233C",
  metalEmissive: "#0D3B59",
  wingEmissive: "#0E4252",
  frameBase: "#142038",
  ringBase: "#94A3B8",
};

const LIGHT_PALETTE = {
  sapphire: "#0284C7",
  emerald: "#059669",
  indigo: "#4F46E5",
  slate: "#475569",
  canvasFog: "#E9EFF6",
  metalBase: "#CBD5E1",
  metalWing: "#DDE6F0",
  metalEmissive: "#0284C7",
  wingEmissive: "#059669",
  frameBase: "#B8C7D9",
  ringBase: "#7C8FA6",
};

type TechIconId = "ts" | "react" | "next" | "three" | "node" | "python" | "rust" | "supabase";

type TechIconSpec = {
  id: TechIconId;
  label: string;
  accent: string;
  lightAccent: string;
  orbit: 0 | 1;
  angleOffset: number;
  bobSpeed: number;
  bobPhase: number;
};

const TECH_ICONS: TechIconSpec[] = [
  // Inner tilted elliptical orbit (4 icons)
  {
    id: "ts",
    label: "TS",
    accent: "#3178C6",
    lightAccent: "#2563EB",
    orbit: 0,
    angleOffset: 0,
    bobSpeed: 1.35,
    bobPhase: 0.2,
  },
  {
    id: "react",
    label: "REACT",
    accent: "#61DAFB",
    lightAccent: "#0284C7",
    orbit: 0,
    angleOffset: Math.PI * 0.5,
    bobSpeed: 1.45,
    bobPhase: 1.4,
  },
  {
    id: "next",
    label: "NEXT",
    accent: "#F1F5F9",
    lightAccent: "#0F172A",
    orbit: 0,
    angleOffset: Math.PI,
    bobSpeed: 1.3,
    bobPhase: 2.7,
  },
  {
    id: "three",
    label: "3D",
    accent: "#22D3EE",
    lightAccent: "#0891B2",
    orbit: 0,
    angleOffset: Math.PI * 1.5,
    bobSpeed: 1.4,
    bobPhase: 4.1,
  },
  // Outer counter-tilted elliptical orbit (4 icons)
  {
    id: "node",
    label: "NODE",
    accent: "#34D399",
    lightAccent: "#059669",
    orbit: 1,
    angleOffset: Math.PI * 0.25,
    bobSpeed: 1.25,
    bobPhase: 0.8,
  },
  {
    id: "python",
    label: "PY",
    accent: "#FBBF24",
    lightAccent: "#D97706",
    orbit: 1,
    angleOffset: Math.PI * 0.75,
    bobSpeed: 1.5,
    bobPhase: 2.1,
  },
  {
    id: "rust",
    label: "RUST",
    accent: "#FB7185",
    lightAccent: "#E11D48",
    orbit: 1,
    angleOffset: Math.PI * 1.25,
    bobSpeed: 1.32,
    bobPhase: 3.5,
  },
  {
    id: "supabase",
    label: "SB",
    accent: "#10B981",
    lightAccent: "#047857",
    orbit: 1,
    angleOffset: Math.PI * 1.75,
    bobSpeed: 1.42,
    bobPhase: 4.9,
  },
];

const ORBIT_CONFIGS = [
  {
    rx: 3.25,
    ry: 1.52,
    tiltX: 0.36,
    tiltY: 0.14,
    tiltZ: 0.24,
    speed: 0.23,
  },
  {
    rx: 3.88,
    ry: 1.92,
    tiltX: -0.34,
    tiltY: -0.18,
    tiltZ: -0.27,
    speed: -0.17,
  },
] as const;

function createPrimaryBladeGeometry(): THREE.ExtrudeGeometry {
  const s = 0.88;
  const shape = new THREE.Shape();
  shape.moveTo(-0.98 * s, 0.98 * s);
  shape.lineTo(-0.84 * s, 1.1 * s);
  shape.lineTo(-0.54 * s, 1.1 * s);
  shape.lineTo(0.98 * s, -0.98 * s);
  shape.lineTo(0.84 * s, -1.1 * s);
  shape.lineTo(0.54 * s, -1.1 * s);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.044,
    bevelSegments: 5,
    curveSegments: 12,
  });
  geometry.center();
  return geometry;
}

function createInterlockingWingGeometry(): THREE.ExtrudeGeometry {
  const s = 0.88;
  const shape = new THREE.Shape();
  // Upper-right interlocking wing (mirror-aligned with primary blade, precision gap)
  shape.moveTo(0.1 * s, 0.5 * s);
  shape.lineTo(0.36 * s, 0.14 * s);
  shape.lineTo(0.98 * s, 0.98 * s);
  shape.lineTo(0.84 * s, 1.1 * s);
  shape.lineTo(0.54 * s, 1.1 * s);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.23,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.04,
    bevelSegments: 5,
    curveSegments: 12,
  });
  // Center along Z only so X/Y stay anchored in monogram coordinates for 180deg symmetry
  geometry.computeBoundingBox();
  if (geometry.boundingBox) {
    const zCenter = (geometry.boundingBox.min.z + geometry.boundingBox.max.z) / 2;
    geometry.translate(0, 0, -zCenter);
  }
  return geometry;
}

function createDiamondFrameGeometry(): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  const rOut = 2.12;
  const cOut = 0.16;
  outer.moveTo(cOut, rOut);
  outer.lineTo(-cOut, rOut);
  outer.lineTo(-rOut, cOut);
  outer.lineTo(-rOut, -cOut);
  outer.lineTo(-cOut, -rOut);
  outer.lineTo(cOut, -rOut);
  outer.lineTo(rOut, -cOut);
  outer.lineTo(rOut, cOut);
  outer.closePath();

  const inner = new THREE.Path();
  const rIn = 1.9;
  const cIn = 0.13;
  inner.moveTo(cIn, rIn);
  inner.lineTo(rIn, cIn);
  inner.lineTo(rIn, -cIn);
  inner.lineTo(cIn, -rIn);
  inner.lineTo(-cIn, -rIn);
  inner.lineTo(-rIn, -cIn);
  inner.lineTo(-rIn, cIn);
  inner.lineTo(-cIn, rIn);
  inner.closePath();

  outer.holes.push(inner);

  const geometry = new THREE.ExtrudeGeometry(outer, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.036,
    bevelSize: 0.028,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geometry.center();
  return geometry;
}

function createEllipticalTrackGeometry(rx: number, ry: number, tubeRadius = 0.008): THREE.TubeGeometry {
  const points: THREE.Vector3[] = [];
  const segments = 72;
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(theta) * rx, Math.sin(theta) * ry, 0));
  }
  const curve = new THREE.CatmullRomCurve3(points, true);
  return new THREE.TubeGeometry(curve, 112, tubeRadius, 6, true);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createTechIconTexture(spec: TechIconSpec, isLight: boolean): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const size = 512;
  const half = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const accent = isLight ? spec.lightAccent : spec.accent;

  // Base circular metallic-glass face
  const bgGrad = ctx.createRadialGradient(half * 0.72, half * 0.62, 24, half, half, half);
  if (isLight) {
    bgGrad.addColorStop(0, "#F8FAFC");
    bgGrad.addColorStop(0.68, "#E6EEF6");
    bgGrad.addColorStop(1, "#CBD8E6");
  } else {
    bgGrad.addColorStop(0, "#17243D");
    bgGrad.addColorStop(0.68, "#0B1324");
    bgGrad.addColorStop(1, "#050912");
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(half, half, half - 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = bgGrad;
  ctx.fill();
  ctx.clip();

  // Subtle accent aura inside the coin
  const auraGrad = ctx.createRadialGradient(half, half * 0.92, 10, half, half, half * 0.85);
  auraGrad.addColorStop(0, `${accent}${isLight ? "26" : "38"}`);
  auraGrad.addColorStop(0.6, `${accent}${isLight ? "0D" : "12"}`);
  auraGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = auraGrad;
  ctx.fillRect(0, 0, size, size);

  // Specular top glass highlight arc
  const specGrad = ctx.createLinearGradient(0, 0, 0, half * 1.05);
  specGrad.addColorStop(0, isLight ? "rgba(255,255,255,0.68)" : "rgba(255,255,255,0.16)");
  specGrad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.beginPath();
  ctx.ellipse(half, half * 0.34, half * 0.82, half * 0.44, 0, 0, Math.PI * 2);
  ctx.fillStyle = specGrad;
  ctx.fill();

  // Precision inner ring
  ctx.beginPath();
  ctx.arc(half, half, half - 28, 0, Math.PI * 2);
  ctx.strokeStyle = isLight ? `${accent}55` : `${accent}66`;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Outer micro ring
  ctx.beginPath();
  ctx.arc(half, half, half - 14, 0, Math.PI * 2);
  ctx.strokeStyle = isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Vector glyph per technology
  ctx.save();
  ctx.translate(half, half - 14);

  switch (spec.id) {
    case "ts": {
      drawRoundedRect(ctx, -104, -104, 208, 208, 28);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.strokeStyle = isLight ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.28)";
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 116px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText("TS", 88, 90);
      break;
    }

    case "react": {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 14;
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, 126, 46, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      break;
    }

    case "next": {
      // Crisp Next.js circular badge + bold diagonal-cut N
      ctx.beginPath();
      ctx.arc(0, 0, 118, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? "#0F172A" : "#F8FAFC";
      ctx.fill();

      const fg = isLight ? "#F8FAFC" : "#0B1120";
      ctx.fillStyle = fg;
      // Left stem
      ctx.fillRect(-58, -62, 24, 124);
      // Right stem (shortened at bottom)
      ctx.fillRect(34, -62, 24, 82);
      // Signature diagonal slash
      ctx.beginPath();
      ctx.moveTo(-58, -62);
      ctx.lineTo(-30, -62);
      ctx.lineTo(74, 78);
      ctx.lineTo(48, 88);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "three": {
      // Isometric wireframe 3D prism inspired by Three.js
      ctx.strokeStyle = accent;
      ctx.lineWidth = 11;
      ctx.lineJoin = "round";

      const r = 118;
      const top = { x: 0, y: -r };
      const br = { x: r * 0.96, y: r * 0.72 };
      const bl = { x: -r * 0.96, y: r * 0.72 };
      const midR = { x: (top.x + br.x) / 2, y: (top.y + br.y) / 2 };
      const midL = { x: (top.x + bl.x) / 2, y: (top.y + bl.y) / 2 };
      const midB = { x: (bl.x + br.x) / 2, y: (bl.y + br.y) / 2 };

      // Outer triangle
      ctx.beginPath();
      ctx.moveTo(top.x, top.y);
      ctx.lineTo(br.x, br.y);
      ctx.lineTo(bl.x, bl.y);
      ctx.closePath();
      ctx.fillStyle = `${accent}24`;
      ctx.fill();
      ctx.stroke();

      // Inner inverted triangle
      ctx.beginPath();
      ctx.moveTo(midL.x, midL.y);
      ctx.lineTo(midR.x, midR.y);
      ctx.lineTo(midB.x, midB.y);
      ctx.closePath();
      ctx.stroke();

      // Center accent node
      ctx.beginPath();
      ctx.arc(0, 12, 14, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      break;
    }

    case "node": {
      // Precision Node.js hexagon with JS emblem
      const hexR = 118;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 2;
        const px = Math.cos(angle) * hexR;
        const py = Math.sin(angle) * hexR;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = `${accent}${isLight ? "24" : "2B"}`;
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 14;
      ctx.lineJoin = "round";
      ctx.stroke();

      ctx.fillStyle = isLight ? "#065F46" : "#ECFDF5";
      ctx.font = "800 94px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("JS", 0, 8);
      break;
    }

    case "python": {
      // Dual interlocking Python capsules (blue + amber-gold)
      const pyBlue = isLight ? "#2563EB" : "#38BDF8";
      const pyGold = accent;

      // Upper-left blue block
      drawRoundedRect(ctx, -78, -96, 114, 72, 26);
      ctx.fillStyle = pyBlue;
      ctx.fill();
      drawRoundedRect(ctx, -78, -56, 62, 68, 20);
      ctx.fill();

      // Lower-right gold block
      drawRoundedRect(ctx, -36, 24, 114, 72, 26);
      ctx.fillStyle = pyGold;
      ctx.fill();
      drawRoundedRect(ctx, 16, -12, 62, 68, 20);
      ctx.fill();

      // Eyes
      ctx.fillStyle = isLight ? "#F8FAFC" : "#0B1324";
      ctx.beginPath();
      ctx.arc(-44, -64, 10, 0, Math.PI * 2);
      ctx.arc(44, 64, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "rust": {
      // Precision gear teeth ring + bold R
      const teeth = 12;
      const outerR = 118;
      const innerR = 96;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const angle = (i / (teeth * 2)) * Math.PI * 2;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 11;
      ctx.lineJoin = "round";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.fillStyle = `${accent}${isLight ? "1F" : "29"}`;
      ctx.fill();

      ctx.fillStyle = isLight ? "#9F1239" : "#FFE4E6";
      ctx.font = "900 112px ui-serif, Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("R", 0, 8);
      break;
    }

    case "supabase": {
      // Signature sharp dual-tone Supabase lightning bolt
      ctx.beginPath();
      ctx.moveTo(16, -112);
      ctx.lineTo(-82, 14);
      ctx.lineTo(4, 14);
      ctx.lineTo(-16, 112);
      ctx.lineTo(84, -14);
      ctx.lineTo(-2, -14);
      ctx.closePath();

      const boltGrad = ctx.createLinearGradient(-70, -100, 70, 100);
      boltGrad.addColorStop(0, isLight ? "#34D399" : "#6EE7B7");
      boltGrad.addColorStop(0.55, accent);
      boltGrad.addColorStop(1, isLight ? "#065F46" : "#059669");
      ctx.fillStyle = boltGrad;
      ctx.fill();
      ctx.strokeStyle = isLight ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.28)";
      ctx.lineWidth = 5;
      ctx.lineJoin = "round";
      ctx.stroke();
      break;
    }
  }
  ctx.restore();

  // Crisp micro-label along bottom arc
  ctx.fillStyle = isLight ? "#334155" : "#CBD5E1";
  ctx.font = "700 44px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(spec.label, half, size - 78);

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

type OrbitingTechIconsProps = {
  isLight: boolean;
  baseScale: number;
};

function OrbitingTechIcons({ isLight, baseScale }: OrbitingTechIconsProps) {
  const containerRef = useRef<THREE.Group>(null);
  const iconGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const rimMaterialRefs = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);
  const hoveredIndexRef = useRef<number>(-1);
  const iconScalesRef = useRef<number[]>(TECH_ICONS.map(() => 1));
  const orbitPhasesRef = useRef<number[]>([0, 0]);
  const orbitSpeedsRef = useRef<number[]>([ORBIT_CONFIGS[0].speed, ORBIT_CONFIGS[1].speed]);

  const sharedGeometries = useMemo(() => {
    const coinBody = new THREE.CylinderGeometry(0.42, 0.42, 0.085, 40);
    coinBody.rotateX(Math.PI / 2);

    const faceDisc = new THREE.CircleGeometry(0.39, 40);
    const rimTorus = new THREE.TorusGeometry(0.425, 0.028, 16, 48);
    const haloRing = new THREE.TorusGeometry(0.49, 0.009, 10, 48);

    const track0 = createEllipticalTrackGeometry(ORBIT_CONFIGS[0].rx, ORBIT_CONFIGS[0].ry, 0.008);
    const track1 = createEllipticalTrackGeometry(ORBIT_CONFIGS[1].rx, ORBIT_CONFIGS[1].ry, 0.007);

    return { coinBody, faceDisc, rimTorus, haloRing, track0, track1 };
  }, []);

  useEffect(() => {
    return () => {
      sharedGeometries.coinBody.dispose();
      sharedGeometries.faceDisc.dispose();
      sharedGeometries.rimTorus.dispose();
      sharedGeometries.haloRing.dispose();
      sharedGeometries.track0.dispose();
      sharedGeometries.track1.dispose();
    };
  }, [sharedGeometries]);

  const textures = useMemo(() => {
    return TECH_ICONS.map((spec) => createTechIconTexture(spec, isLight));
  }, [isLight]);

  useEffect(() => {
    return () => {
      textures.forEach((tex) => tex?.dispose());
    };
  }, [textures]);

  const orbitEulers = useMemo(
    () =>
      ORBIT_CONFIGS.map(
        (cfg) => new THREE.Euler(cfg.tiltX, cfg.tiltY, cfg.tiltZ, "XYZ")
      ),
    []
  );

  const scratchVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const anyHovered = hoveredIndexRef.current !== -1;

    // Smoothly damp orbital speeds when user inspects an icon
    for (let o = 0; o < 2; o++) {
      const targetSpeed = ORBIT_CONFIGS[o].speed * (anyHovered ? 0.32 : 1);
      orbitSpeedsRef.current[o] = THREE.MathUtils.damp(
        orbitSpeedsRef.current[o],
        targetSpeed,
        4.5,
        delta
      );
      orbitPhasesRef.current[o] += orbitSpeedsRef.current[o] * delta;
    }

    // Subtle container parallax synced with pointer
    if (containerRef.current) {
      const targetScale = baseScale;
      const nextScale = THREE.MathUtils.damp(
        containerRef.current.scale.x,
        targetScale,
        6,
        delta
      );
      containerRef.current.scale.setScalar(nextScale);

      containerRef.current.rotation.y = THREE.MathUtils.damp(
        containerRef.current.rotation.y,
        state.pointer.x * 0.22,
        3.5,
        delta
      );
      containerRef.current.rotation.x = THREE.MathUtils.damp(
        containerRef.current.rotation.x,
        -state.pointer.y * 0.14,
        3.5,
        delta
      );
    }

    for (let i = 0; i < TECH_ICONS.length; i++) {
      const group = iconGroupRefs.current[i];
      if (!group) continue;

      const spec = TECH_ICONS[i];
      const cfg = ORBIT_CONFIGS[spec.orbit];
      const angle = orbitPhasesRef.current[spec.orbit] + spec.angleOffset;

      scratchVec.set(Math.cos(angle) * cfg.rx, Math.sin(angle) * cfg.ry, 0);
      scratchVec.applyEuler(orbitEulers[spec.orbit]);
      const bobY = Math.sin(t * spec.bobSpeed + spec.bobPhase) * 0.11;

      group.position.x = THREE.MathUtils.damp(group.position.x, scratchVec.x, 8, delta);
      group.position.y = THREE.MathUtils.damp(group.position.y, scratchVec.y + bobY, 8, delta);
      group.position.z = THREE.MathUtils.damp(group.position.z, scratchVec.z, 8, delta);

      const isHovered = hoveredIndexRef.current === i;
      // Depth-aware scale so closer medallions feel subtly larger
      const depthBoost = THREE.MathUtils.clamp(1 + scratchVec.z * 0.065, 0.86, 1.14);
      const targetScale = (isHovered ? 1.24 : 1) * depthBoost;

      iconScalesRef.current[i] = THREE.MathUtils.damp(
        iconScalesRef.current[i],
        targetScale,
        9,
        delta
      );
      group.scale.setScalar(iconScalesRef.current[i]);

      // Smoothly angle each medallion toward viewer with subtle 3D coin shimmer
      const targetRotY = isHovered
        ? state.pointer.x * 0.18
        : Math.sin(t * 0.85 + spec.bobPhase) * 0.24 - scratchVec.x * 0.06;
      const targetRotX = isHovered
        ? -state.pointer.y * 0.15
        : Math.cos(t * 0.75 + spec.bobPhase) * 0.12 + scratchVec.y * 0.05;
      const targetRotZ = Math.sin(t * 0.6 + spec.bobPhase) * 0.04;

      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, 6.5, delta);
      group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, 6.5, delta);
      group.rotation.z = THREE.MathUtils.damp(group.rotation.z, targetRotZ, 6.5, delta);

      const rimMat = rimMaterialRefs.current[i];
      if (rimMat) {
        const targetEmissive = isHovered
          ? isLight
            ? 0.55
            : 1.35
          : isLight
            ? 0.14
            : 0.45;
        rimMat.emissiveIntensity = THREE.MathUtils.damp(
          rimMat.emissiveIntensity,
          targetEmissive,
          8,
          delta
        );
      }
    }
  });

  const [cursorPointer, setCursorPointer] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (cursorPointer) {
      document.body.style.cursor = "pointer";
      return () => {
        document.body.style.cursor = "auto";
      };
    }
    return undefined;
  }, [cursorPointer]);

  const handleOver = (index: number) => {
    hoveredIndexRef.current = index;
    setCursorPointer(true);
  };

  const handleOut = (index: number) => {
    if (hoveredIndexRef.current === index) {
      hoveredIndexRef.current = -1;
      setCursorPointer(false);
    }
  };

  return (
    <group ref={containerRef} scale={baseScale}>
      {/* Precision elliptical orbital guide wires */}
      <mesh
        geometry={sharedGeometries.track0}
        rotation={[ORBIT_CONFIGS[0].tiltX, ORBIT_CONFIGS[0].tiltY, ORBIT_CONFIGS[0].tiltZ]}
      >
        <meshBasicMaterial
          color={isLight ? LIGHT_PALETTE.sapphire : DARK_PALETTE.cyan}
          transparent
          opacity={isLight ? 0.18 : 0.24}
          depthWrite={false}
        />
      </mesh>
      <mesh
        geometry={sharedGeometries.track1}
        rotation={[ORBIT_CONFIGS[1].tiltX, ORBIT_CONFIGS[1].tiltY, ORBIT_CONFIGS[1].tiltZ]}
      >
        <meshBasicMaterial
          color={isLight ? LIGHT_PALETTE.emerald : DARK_PALETTE.violet}
          transparent
          opacity={isLight ? 0.16 : 0.2}
          depthWrite={false}
        />
      </mesh>

      {/* 8 True 3D Beveled Metallic-Glass Medallions */}
      {TECH_ICONS.map((spec, idx) => {
        const accent = isLight ? spec.lightAccent : spec.accent;
        const texture = textures[idx];
        return (
          <group
            key={spec.id}
            ref={(el) => {
              iconGroupRefs.current[idx] = el;
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              handleOver(idx);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              handleOut(idx);
            }}
          >
            {/* Metallic-glass coin body */}
            <mesh geometry={sharedGeometries.coinBody}>
              <meshPhysicalMaterial
                color={isLight ? "#D6E0EC" : "#111C33"}
                emissive={accent}
                emissiveIntensity={isLight ? 0.08 : 0.24}
                metalness={0.86}
                roughness={0.18}
                clearcoat={1}
                clearcoatRoughness={0.08}
                iridescence={0.65}
                iridescenceIOR={1.38}
              />
            </mesh>

            {/* Beveled metallic rim collar */}
            <mesh geometry={sharedGeometries.rimTorus}>
              <meshPhysicalMaterial
                ref={(el) => {
                  rimMaterialRefs.current[idx] = el;
                }}
                color={isLight ? "#94A3B8" : "#64748B"}
                emissive={accent}
                emissiveIntensity={isLight ? 0.14 : 0.45}
                metalness={0.94}
                roughness={0.14}
                clearcoat={1}
              />
            </mesh>

            {/* Soft luminous outer halo ring */}
            <mesh geometry={sharedGeometries.haloRing}>
              <meshBasicMaterial
                color={accent}
                transparent
                opacity={isLight ? 0.28 : 0.46}
                blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>

            {/* Front high-DPI vector icon face */}
            <mesh geometry={sharedGeometries.faceDisc} position={[0, 0, 0.044]}>
              <meshStandardMaterial
                map={texture ?? undefined}
                metalness={0.18}
                roughness={0.22}
                emissive={accent}
                emissiveIntensity={isLight ? 0.04 : 0.12}
              />
            </mesh>

            {/* Back high-DPI vector icon face */}
            <mesh
              geometry={sharedGeometries.faceDisc}
              position={[0, 0, -0.044]}
              rotation={[0, Math.PI, 0]}
            >
              <meshStandardMaterial
                map={texture ?? undefined}
                metalness={0.18}
                roughness={0.22}
                emissive={accent}
                emissiveIntensity={isLight ? 0.04 : 0.12}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

type MonogramProps = {
  isLight: boolean;
  compact: boolean;
  progress?: React.MutableRefObject<number>;
};

function XennusMonogram({ isLight, compact, progress }: MonogramProps) {
  const groupRef = useRef<THREE.Group>(null);
  const emblemRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreInnerRef = useRef<THREE.Mesh>(null);
  const coreShellRef = useRef<THREE.Mesh>(null);
  const coreHaloRef = useRef<THREE.Mesh>(null);
  const frameRef = useRef<THREE.Group>(null);
  const ringOneRef = useRef<THREE.Group>(null);
  const ringTwoRef = useRef<THREE.Group>(null);
  const hoveredRef = useRef(false);
  const hoverScaleRef = useRef(1);
  const spinBoostRef = useRef(1);
  const { viewport } = useThree();

  const geometries = useMemo(() => {
    const primaryBlade = createPrimaryBladeGeometry();
    const wingBlade = createInterlockingWingGeometry();
    const diamondFrame = createDiamondFrameGeometry();

    const primaryEdges = new THREE.EdgesGeometry(primaryBlade, 24);
    const wingEdges = new THREE.EdgesGeometry(wingBlade, 24);
    const frameEdges = new THREE.EdgesGeometry(diamondFrame, 28);

    return {
      primaryBlade,
      wingBlade,
      diamondFrame,
      primaryEdges,
      wingEdges,
      frameEdges,
    };
  }, []);

  useEffect(() => {
    return () => {
      geometries.primaryBlade.dispose();
      geometries.wingBlade.dispose();
      geometries.diamondFrame.dispose();
      geometries.primaryEdges.dispose();
      geometries.wingEdges.dispose();
      geometries.frameEdges.dispose();
    };
  }, [geometries]);

  const isNarrow = compact || viewport.width < 5.8;
  const baseScale = compact
    ? Math.min(0.95, Math.max(0.72, viewport.width / 5.4))
    : isNarrow
      ? 0.64
      : Math.min(0.98, Math.max(0.8, viewport.width / 11.4));

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const pointerX = state.pointer.x;
    const pointerY = state.pointer.y;
    const scrollProgress = progress?.current ?? 0;

    // Ultra-smooth frame-rate-independent damping for hover scale & spin boost
    hoverScaleRef.current = THREE.MathUtils.damp(
      hoverScaleRef.current,
      hoveredRef.current ? 1.075 : 1,
      8.5,
      delta
    );
    spinBoostRef.current = THREE.MathUtils.damp(
      spinBoostRef.current,
      hoveredRef.current ? 1.55 : 1,
      5.5,
      delta
    );

    if (groupRef.current) {
      const targetRotY =
        pointerX * (compact ? 0.36 : 0.44) +
        Math.sin(t * 0.42) * 0.18 +
        scrollProgress * 0.65;
      const targetRotX =
        -pointerY * (compact ? 0.24 : 0.28) + Math.cos(t * 0.34) * 0.07;

      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        targetRotY,
        4.2,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        targetRotX,
        4.2,
        delta
      );

      const targetPosX = pointerX * (compact ? 0.12 : isNarrow ? 0.16 : 0.38);
      const targetPosY =
        pointerY * (compact ? 0.09 : isNarrow ? 0.12 : 0.24) +
        (compact ? 0 : isNarrow ? 0.16 : 0);

      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        targetPosX,
        3.2,
        delta
      );
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        targetPosY,
        3.2,
        delta
      );

      const targetScale = baseScale * hoverScaleRef.current;
      const nextScale = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8, delta);
      groupRef.current.scale.setScalar(nextScale);
    }

    if (emblemRef.current) {
      emblemRef.current.rotation.z = THREE.MathUtils.damp(
        emblemRef.current.rotation.z,
        Math.sin(t * 0.5) * 0.028,
        5,
        delta
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.95 * spinBoostRef.current;
      coreRef.current.rotation.x = THREE.MathUtils.damp(
        coreRef.current.rotation.x,
        Math.sin(t * 0.72) * 0.26,
        5,
        delta
      );
      const pulse = 1 + Math.sin(t * 2.15) * 0.065;
      coreRef.current.scale.x = THREE.MathUtils.damp(coreRef.current.scale.x, 0.23 * pulse, 8, delta);
      coreRef.current.scale.y = THREE.MathUtils.damp(coreRef.current.scale.y, 0.34 * pulse, 8, delta);
      coreRef.current.scale.z = THREE.MathUtils.damp(coreRef.current.scale.z, 0.23 * pulse, 8, delta);
    }

    if (coreInnerRef.current) {
      coreInnerRef.current.rotation.y -= delta * 1.45 * spinBoostRef.current;
      coreInnerRef.current.rotation.z += delta * 0.7 * spinBoostRef.current;
    }

    if (coreShellRef.current) {
      coreShellRef.current.rotation.y -= delta * 0.62 * spinBoostRef.current;
      coreShellRef.current.rotation.z += delta * 0.36 * spinBoostRef.current;
    }

    if (coreHaloRef.current) {
      const haloScale = 1 + Math.sin(t * 1.8) * 0.08;
      coreHaloRef.current.scale.x = THREE.MathUtils.damp(coreHaloRef.current.scale.x, haloScale, 6, delta);
      coreHaloRef.current.scale.y = THREE.MathUtils.damp(coreHaloRef.current.scale.y, haloScale, 6, delta);
      coreHaloRef.current.rotation.z -= delta * 0.4;
    }

    if (frameRef.current) {
      frameRef.current.rotation.z = THREE.MathUtils.damp(
        frameRef.current.rotation.z,
        Math.sin(t * 0.38) * 0.042,
        4.5,
        delta
      );
    }

    if (ringOneRef.current) {
      ringOneRef.current.rotation.z += delta * 0.34 * spinBoostRef.current;
      ringOneRef.current.rotation.x = THREE.MathUtils.damp(
        ringOneRef.current.rotation.x,
        Math.PI * 0.34 + Math.sin(t * 0.42) * 0.09,
        4.5,
        delta
      );
      ringOneRef.current.rotation.y = THREE.MathUtils.damp(
        ringOneRef.current.rotation.y,
        0.26 + Math.cos(t * 0.3) * 0.06,
        4.5,
        delta
      );
    }

    if (ringTwoRef.current) {
      ringTwoRef.current.rotation.z -= delta * 0.25 * spinBoostRef.current;
      ringTwoRef.current.rotation.x = THREE.MathUtils.damp(
        ringTwoRef.current.rotation.x,
        -Math.PI * 0.28 + Math.cos(t * 0.36) * 0.08,
        4.5,
        delta
      );
      ringTwoRef.current.rotation.y = THREE.MathUtils.damp(
        ringTwoRef.current.rotation.y,
        -0.42 + Math.sin(t * 0.32) * 0.08,
        4.5,
        delta
      );
    }
  });

  const handlePointerOver = () => {
    hoveredRef.current = true;
    if (typeof document !== "undefined") {
      document.body.style.cursor = "pointer";
    }
  };

  const handlePointerOut = () => {
    hoveredRef.current = false;
    if (typeof document !== "undefined") {
      document.body.style.cursor = "auto";
    }
  };

  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.cursor = "auto";
      }
    };
  }, []);

  const primaryAccent = isLight ? LIGHT_PALETTE.sapphire : DARK_PALETTE.cyan;
  const secondaryAccent = isLight ? LIGHT_PALETTE.emerald : DARK_PALETTE.emerald;
  const tertiaryAccent = isLight ? LIGHT_PALETTE.indigo : DARK_PALETTE.violet;

  return (
    <>
      <Float speed={1.55} rotationIntensity={0.14} floatIntensity={compact ? 0.28 : 0.38}>
        <group
          ref={groupRef}
          scale={baseScale}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          {/* Center extruded iridescent clearcoat titanium "X" monogram */}
          <group ref={emblemRef}>
            {/* Primary continuous diagonal blade (\) */}
            <mesh geometry={geometries.primaryBlade} position={[0, 0, 0.03]}>
              <meshPhysicalMaterial
                color={isLight ? LIGHT_PALETTE.metalBase : DARK_PALETTE.metalBase}
                emissive={isLight ? LIGHT_PALETTE.metalEmissive : DARK_PALETTE.metalEmissive}
                emissiveIntensity={isLight ? 0.08 : 0.62}
                metalness={0.9}
                roughness={0.12}
                clearcoat={1}
                clearcoatRoughness={0.06}
                iridescence={0.95}
                iridescenceIOR={1.45}
                iridescenceThicknessRange={isLight ? [200, 520] : [180, 680]}
                reflectivity={1}
              />
            </mesh>
            {/* Luminous beveled rim lines on primary blade */}
            <lineSegments geometry={geometries.primaryEdges} position={[0, 0, 0.031]}>
              <lineBasicMaterial
                color={primaryAccent}
                transparent
                opacity={isLight ? 0.42 : 0.72}
                blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
                depthWrite={false}
              />
            </lineSegments>

            {/* Upper-right interlocking diagonal wing (/) */}
            <mesh geometry={geometries.wingBlade} position={[0, 0, -0.04]}>
              <meshPhysicalMaterial
                color={isLight ? LIGHT_PALETTE.metalWing : DARK_PALETTE.metalWing}
                emissive={isLight ? LIGHT_PALETTE.wingEmissive : DARK_PALETTE.wingEmissive}
                emissiveIntensity={isLight ? 0.07 : 0.56}
                metalness={0.9}
                roughness={0.12}
                clearcoat={1}
                clearcoatRoughness={0.06}
                iridescence={0.95}
                iridescenceIOR={1.45}
                iridescenceThicknessRange={isLight ? [220, 540] : [220, 700]}
                reflectivity={1}
              />
            </mesh>
            <lineSegments geometry={geometries.wingEdges} position={[0, 0, -0.039]}>
              <lineBasicMaterial
                color={secondaryAccent}
                transparent
                opacity={isLight ? 0.36 : 0.64}
                blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
                depthWrite={false}
              />
            </lineSegments>

            {/* Lower-left interlocking diagonal wing (exact 180deg symmetry) */}
            <mesh
              geometry={geometries.wingBlade}
              position={[0, 0, -0.04]}
              rotation={[0, 0, Math.PI]}
            >
              <meshPhysicalMaterial
                color={isLight ? LIGHT_PALETTE.metalWing : DARK_PALETTE.metalWing}
                emissive={isLight ? LIGHT_PALETTE.wingEmissive : DARK_PALETTE.wingEmissive}
                emissiveIntensity={isLight ? 0.07 : 0.56}
                metalness={0.9}
                roughness={0.12}
                clearcoat={1}
                clearcoatRoughness={0.06}
                iridescence={0.95}
                iridescenceIOR={1.45}
                iridescenceThicknessRange={isLight ? [220, 540] : [220, 700]}
                reflectivity={1}
              />
            </mesh>
            <lineSegments
              geometry={geometries.wingEdges}
              position={[0, 0, -0.039]}
              rotation={[0, 0, Math.PI]}
            >
              <lineBasicMaterial
                color={tertiaryAccent}
                transparent
                opacity={isLight ? 0.34 : 0.64}
                blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
                depthWrite={false}
              />
            </lineSegments>
          </group>

          {/* Radiant multi-layered energy core crystal at the nexus */}
          <group position={[0, 0, 0.3]}>
            {/* Outer faceted crystal prism */}
            <mesh ref={coreRef} scale={[0.23, 0.34, 0.23]}>
              <octahedronGeometry args={[1, 0]} />
              <meshPhysicalMaterial
                color={primaryAccent}
                emissive={primaryAccent}
                emissiveIntensity={isLight ? 1.05 : 2.35}
                metalness={0.22}
                roughness={0.06}
                clearcoat={1}
                iridescence={1}
                iridescenceIOR={1.5}
                transparent
                opacity={0.92}
              />
            </mesh>

            {/* Inner violet/emerald plasma heart */}
            <mesh ref={coreInnerRef} scale={[0.13, 0.19, 0.13]}>
              <icosahedronGeometry args={[1, 0]} />
              <meshBasicMaterial
                color={isLight ? LIGHT_PALETTE.emerald : "#FFFFFF"}
                transparent
                opacity={isLight ? 0.78 : 0.95}
              />
            </mesh>

            {/* Counter-rotating wireframe energy cage */}
            <mesh ref={coreShellRef} scale={[0.35, 0.48, 0.35]}>
              <octahedronGeometry args={[1, 0]} />
              <meshBasicMaterial
                color={secondaryAccent}
                wireframe
                transparent
                opacity={isLight ? 0.44 : 0.58}
                blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>

            {/* Nexus halo ring */}
            <mesh ref={coreHaloRef}>
              <torusGeometry args={[0.42, 0.012, 12, 64]} />
              <meshBasicMaterial
                color={tertiaryAccent}
                transparent
                opacity={isLight ? 0.3 : 0.55}
                blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>

            <pointLight
              position={[0, 0, 0.2]}
              intensity={isLight ? 3.2 : 9.5}
              distance={4.2}
              color={primaryAccent}
            />
          </group>

          {/* Chamfered precision diamond halo frame + luminous beveled rim */}
          <group ref={frameRef} position={[0, 0, -0.11]}>
            <mesh geometry={geometries.diamondFrame}>
              <meshPhysicalMaterial
                color={isLight ? LIGHT_PALETTE.frameBase : DARK_PALETTE.frameBase}
                emissive={isLight ? LIGHT_PALETTE.sapphire : "#112A4C"}
                emissiveIntensity={isLight ? 0.06 : 0.4}
                metalness={0.9}
                roughness={0.14}
                clearcoat={1}
                clearcoatRoughness={0.08}
                iridescence={0.85}
                iridescenceIOR={1.42}
              />
            </mesh>
            <lineSegments geometry={geometries.frameEdges}>
              <lineBasicMaterial
                color={primaryAccent}
                transparent
                opacity={isLight ? 0.34 : 0.58}
                blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
                depthWrite={false}
              />
            </lineSegments>
          </group>

          {/* Dual counter-rotating precision titanium gyroscope rings */}
          <group ref={ringOneRef} rotation={[Math.PI * 0.34, 0.26, 0]}>
            <mesh>
              <torusGeometry args={[2.48, 0.022, 18, 128]} />
              <meshPhysicalMaterial
                color={isLight ? LIGHT_PALETTE.ringBase : "#64748B"}
                emissive={primaryAccent}
                emissiveIntensity={isLight ? 0.16 : 0.52}
                metalness={0.94}
                roughness={0.14}
                clearcoat={1}
              />
            </mesh>
            {/* Secondary micro inner trim ring */}
            <mesh>
              <torusGeometry args={[2.39, 0.006, 10, 128]} />
              <meshBasicMaterial
                color={primaryAccent}
                transparent
                opacity={isLight ? 0.28 : 0.52}
                blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            {/* Orbital telemetry nodes */}
            <mesh position={[2.48, 0, 0]}>
              <sphereGeometry args={[0.052, 16, 16]} />
              <meshBasicMaterial color={primaryAccent} />
            </mesh>
            <mesh position={[-2.48, 0, 0]}>
              <sphereGeometry args={[0.04, 16, 16]} />
              <meshBasicMaterial color={secondaryAccent} />
            </mesh>
          </group>

          <group ref={ringTwoRef} rotation={[-Math.PI * 0.28, -0.42, 0]}>
            <mesh>
              <torusGeometry args={[2.84, 0.017, 18, 128]} />
              <meshPhysicalMaterial
                color={isLight ? "#94A3B8" : "#475569"}
                emissive={tertiaryAccent}
                emissiveIntensity={isLight ? 0.12 : 0.46}
                metalness={0.92}
                roughness={0.16}
                clearcoat={1}
              />
            </mesh>
            <mesh position={[0, 2.84, 0]}>
              <sphereGeometry args={[0.046, 16, 16]} />
              <meshBasicMaterial color={secondaryAccent} />
            </mesh>
            <mesh position={[0, -2.84, 0]}>
              <sphereGeometry args={[0.038, 16, 16]} />
              <meshBasicMaterial color={tertiaryAccent} />
            </mesh>
          </group>
        </group>
      </Float>

      {/* 8 True 3D Orbiting Language & Tech Icon Medallions (hidden in compact preview) */}
      {!compact && <OrbitingTechIcons isLight={isLight} baseScale={baseScale} />}
    </>
  );
}

type CodeTokenKind = "kw" | "fn" | "str" | "type" | "num" | "op" | "plain" | "comment";

type CodeToken = {
  text: string;
  kind: CodeTokenKind;
};

type CodeBlockSpec = {
  id: string;
  filename: string;
  lines: CodeToken[][];
  pos: readonly [number, number, number];
  scale: number;
};

const CODE_BLOCK_SPECS: CodeBlockSpec[] = [
  {
    id: "studio",
    filename: "studio.config.ts",
    pos: [-6.3, 2.75, -3.4],
    scale: 1.0,
    lines: [
      [
        { text: "const ", kind: "kw" },
        { text: "studio", kind: "plain" },
        { text: " = ", kind: "op" },
        { text: '"SMK"', kind: "str" },
      ],
      [
        { text: "export ", kind: "kw" },
        { text: "{ ", kind: "op" },
        { text: "studio", kind: "plain" },
        { text: " }", kind: "op" },
      ],
    ],
  },
  {
    id: "gsap",
    filename: "motion.ts",
    pos: [-5.1, 0.85, -2.5],
    scale: 0.96,
    lines: [
      [
        { text: "gsap", kind: "plain" },
        { text: ".", kind: "op" },
        { text: "to", kind: "fn" },
        { text: "(win, { ", kind: "op" },
        { text: "ease", kind: "plain" },
        { text: ": ", kind: "op" },
        { text: '"expo.out"', kind: "str" },
        { text: " })", kind: "op" },
      ],
      [
        { text: "// 60fps spring choreography", kind: "comment" },
      ],
    ],
  },
  {
    id: "canvas",
    filename: "HeroScene.tsx",
    pos: [5.2, 1.05, -2.4],
    scale: 0.98,
    lines: [
      [
        { text: "<", kind: "op" },
        { text: "Canvas ", kind: "fn" },
        { text: "dpr", kind: "type" },
        { text: "={[", kind: "op" },
        { text: "1", kind: "num" },
        { text: ", ", kind: "op" },
        { text: "1.5", kind: "num" },
        { text: "]} />", kind: "op" },
      ],
      [
        { text: "  <", kind: "op" },
        { text: "XennusMonogram ", kind: "fn" },
        { text: "/>", kind: "op" },
      ],
    ],
  },
  {
    id: "ship",
    filename: "deploy.ts",
    pos: [6.3, 2.8, -3.6],
    scale: 1.02,
    lines: [
      [
        { text: "async function ", kind: "kw" },
        { text: "ship", kind: "fn" },
        { text: "() {", kind: "op" },
      ],
      [
        { text: "  return ", kind: "kw" },
        { text: "200", kind: "num" },
      ],
      [{ text: "}", kind: "op" }],
    ],
  },
  {
    id: "rust",
    filename: "main.rs",
    pos: [-6.85, -0.55, -4.8],
    scale: 1.04,
    lines: [
      [
        { text: "fn ", kind: "kw" },
        { text: "main", kind: "fn" },
        { text: "() -> ", kind: "op" },
        { text: "Result", kind: "type" },
        { text: "<()>", kind: "op" },
      ],
      [
        { text: "  Ok", kind: "fn" },
        { text: "(())", kind: "op" },
      ],
    ],
  },
  {
    id: "sql",
    filename: "awards.sql",
    pos: [6.95, -0.45, -4.6],
    scale: 1.05,
    lines: [
      [
        { text: "SELECT ", kind: "kw" },
        { text: "* ", kind: "op" },
        { text: "FROM ", kind: "kw" },
        { text: "awards", kind: "plain" },
      ],
      [
        { text: "WHERE ", kind: "kw" },
        { text: "rank ", kind: "plain" },
        { text: "= ", kind: "op" },
        { text: "1", kind: "num" },
      ],
    ],
  },
  {
    id: "git",
    filename: "terminal",
    pos: [-5.0, -1.9, -2.8],
    scale: 0.94,
    lines: [
      [
        { text: "$ ", kind: "op" },
        { text: "git ", kind: "kw" },
        { text: "push ", kind: "fn" },
        { text: "origin ", kind: "plain" },
        { text: "main", kind: "str" },
      ],
      [{ text: "Everything up-to-date", kind: "comment" }],
    ],
  },
  {
    id: "os",
    filename: "Desktop.tsx",
    pos: [5.1, -1.85, -2.7],
    scale: 0.96,
    lines: [
      [
        { text: "export default function ", kind: "kw" },
        { text: "OS", kind: "fn" },
        { text: "() {", kind: "op" },
      ],
      [
        { text: "  return ", kind: "kw" },
        { text: "<", kind: "op" },
        { text: "Dock ", kind: "fn" },
        { text: "/>", kind: "op" },
      ],
    ],
  },
  {
    id: "craft",
    filename: "types.ts",
    pos: [-2.95, 3.65, -4.9],
    scale: 1.04,
    lines: [
      [
        { text: "type ", kind: "kw" },
        { text: "Craft ", kind: "type" },
        { text: "= ", kind: "op" },
        { text: '"3D"', kind: "str" },
        { text: " | ", kind: "op" },
        { text: '"AI"', kind: "str" },
        { text: " | ", kind: "op" },
        { text: '"Web"', kind: "str" },
      ],
      [{ text: "// engineered end-to-end", kind: "comment" }],
    ],
  },
  {
    id: "location",
    filename: "profile.ts",
    pos: [3.1, 3.55, -5.1],
    scale: 1.02,
    lines: [
      [
        { text: "const ", kind: "kw" },
        { text: "location", kind: "plain" },
        { text: " = ", kind: "op" },
        { text: '"Taungoo"', kind: "str" },
      ],
      [
        { text: "const ", kind: "kw" },
        { text: "available", kind: "plain" },
        { text: " = ", kind: "op" },
        { text: "true", kind: "num" },
      ],
    ],
  },
  {
    id: "damp",
    filename: "physics.ts",
    pos: [0.15, 4.15, -6.2],
    scale: 1.08,
    lines: [
      [
        { text: "MathUtils", kind: "type" },
        { text: ".", kind: "op" },
        { text: "damp", kind: "fn" },
        { text: "(v, target, ", kind: "op" },
        { text: "4.5", kind: "num" },
        { text: ", dt)", kind: "op" },
      ],
      [{ text: "// frame-rate independent", kind: "comment" }],
    ],
  },
  {
    id: "api",
    filename: "client.ts",
    pos: [-6.45, -3.15, -5.2],
    scale: 1.04,
    lines: [
      [
        { text: "const ", kind: "kw" },
        { text: "res", kind: "plain" },
        { text: " = ", kind: "op" },
        { text: "await ", kind: "kw" },
        { text: "fetch", kind: "fn" },
        { text: "(", kind: "op" },
        { text: '"/api/work"', kind: "str" },
        { text: ")", kind: "op" },
      ],
      [
        { text: "return ", kind: "kw" },
        { text: "res", kind: "plain" },
        { text: ".", kind: "op" },
        { text: "json", kind: "fn" },
        { text: "()", kind: "op" },
      ],
    ],
  },
  {
    id: "wm",
    filename: "window.ts",
    pos: [6.4, -3.2, -5.4],
    scale: 1.04,
    lines: [
      [
        { text: "interface ", kind: "kw" },
        { text: "WindowState ", kind: "type" },
        { text: "{", kind: "op" },
      ],
      [
        { text: "  zIndex", kind: "plain" },
        { text: ": ", kind: "op" },
        { text: "number", kind: "type" },
      ],
      [{ text: "}", kind: "op" }],
    ],
  },
  {
    id: "glass",
    filename: "ui.tsx",
    pos: [-2.65, -3.65, -5.0],
    scale: 1.02,
    lines: [
      [
        { text: "return ", kind: "kw" },
        { text: "<", kind: "op" },
        { text: "GlassCard ", kind: "fn" },
        { text: "blur", kind: "type" },
        { text: "=", kind: "op" },
        { text: '"xl"', kind: "str" },
        { text: " />", kind: "op" },
      ],
      [{ text: "// frosted spatial chrome", kind: "comment" }],
    ],
  },
  {
    id: "perf",
    filename: "telemetry.ts",
    pos: [2.75, -3.7, -5.6],
    scale: 1.04,
    lines: [
      [
        { text: "const ", kind: "kw" },
        { text: "fps", kind: "plain" },
        { text: " = ", kind: "op" },
        { text: "Math", kind: "type" },
        { text: ".", kind: "op" },
        { text: "round", kind: "fn" },
        { text: "(", kind: "op" },
        { text: "1", kind: "num" },
        { text: " / dt)", kind: "op" },
      ],
      [{ text: "// zero-jank render loop", kind: "comment" }],
    ],
  },
];

function getTokenColor(kind: CodeTokenKind, isLight: boolean): string {
  if (isLight) {
    switch (kind) {
      case "kw":
        return "#4F46E5";
      case "fn":
        return "#0284C7";
      case "str":
        return "#059669";
      case "type":
        return "#B45309";
      case "num":
        return "#C2410C";
      case "comment":
        return "#64748B";
      case "op":
        return "#475569";
      case "plain":
      default:
        return "#1E293B";
    }
  }
  switch (kind) {
    case "kw":
      return "#A78BFA";
    case "fn":
      return "#22D3EE";
    case "str":
      return "#34D399";
    case "type":
      return "#FBBF24";
    case "num":
      return "#FB7185";
    case "comment":
      return "#64748B";
    case "op":
      return "#94A3B8";
    case "plain":
    default:
      return "#E2E8F0";
  }
}

function createCodeBlockTexture(
  spec: CodeBlockSpec,
  isLight: boolean
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const width = 640;
  const height = 280;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const pad = 12;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  const radius = 24;

  // Frosted translucent glass card body
  ctx.save();
  drawRoundedRect(ctx, pad, pad, cardW, cardH, radius);
  const bgGrad = ctx.createLinearGradient(pad, pad, pad + cardW, pad + cardH);
  if (isLight) {
    bgGrad.addColorStop(0, "rgba(248, 250, 252, 0.94)");
    bgGrad.addColorStop(0.55, "rgba(235, 242, 250, 0.9)");
    bgGrad.addColorStop(1, "rgba(222, 232, 244, 0.88)");
  } else {
    bgGrad.addColorStop(0, "rgba(15, 25, 46, 0.92)");
    bgGrad.addColorStop(0.55, "rgba(10, 18, 34, 0.88)");
    bgGrad.addColorStop(1, "rgba(7, 12, 24, 0.9)");
  }
  ctx.fillStyle = bgGrad;
  ctx.fill();
  ctx.clip();

  // Top glass specular sheen
  const sheenGrad = ctx.createLinearGradient(0, pad, 0, pad + 92);
  sheenGrad.addColorStop(
    0,
    isLight ? "rgba(255, 255, 255, 0.72)" : "rgba(148, 163, 184, 0.14)"
  );
  sheenGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(pad, pad, cardW, 92);

  // Subtle corner cyan/sapphire glow
  const glowGrad = ctx.createRadialGradient(
    pad + cardW * 0.88,
    pad + cardH * 0.92,
    8,
    pad + cardW * 0.88,
    pad + cardH * 0.92,
    220
  );
  glowGrad.addColorStop(
    0,
    isLight ? "rgba(2, 132, 199, 0.14)" : "rgba(34, 211, 238, 0.18)"
  );
  glowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glowGrad;
  ctx.fillRect(pad, pad, cardW, cardH);

  // macOS title bar with traffic-light dots
  const dotY = pad + 34;
  const dotStartX = pad + 30;
  const dots = [
    { color: "#FF5F56", x: dotStartX },
    { color: "#FFBD2E", x: dotStartX + 24 },
    { color: "#27C93F", x: dotStartX + 48 },
  ];
  for (const dot of dots) {
    ctx.beginPath();
    ctx.arc(dot.x, dotY, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = dot.color;
    ctx.globalAlpha = isLight ? 0.85 : 0.82;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Filename label in title bar
  ctx.font = "600 18px ui-monospace, SFMono-Regular, Menlo, Monaco, monospace";
  ctx.fillStyle = isLight ? "rgba(51, 65, 85, 0.78)" : "rgba(148, 163, 184, 0.78)";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(spec.filename, pad + cardW - 24, dotY);

  // Title bar divider
  ctx.beginPath();
  ctx.moveTo(pad + 18, pad + 62);
  ctx.lineTo(pad + cardW - 18, pad + 62);
  ctx.strokeStyle = isLight ? "rgba(71, 85, 105, 0.18)" : "rgba(148, 163, 184, 0.18)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Monospace syntax-highlighted code lines
  const codeFont = "600 22px ui-monospace, SFMono-Regular, Menlo, Monaco, monospace";
  const lineStartY = spec.lines.length === 3 ? pad + 108 : pad + 124;
  const lineHeight = 46;

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  spec.lines.forEach((tokens, lineIdx) => {
    const y = lineStartY + lineIdx * lineHeight;

    // Subtle line number
    ctx.font = "500 17px ui-monospace, SFMono-Regular, Menlo, Monaco, monospace";
    ctx.fillStyle = isLight ? "rgba(100, 116, 139, 0.55)" : "rgba(100, 116, 139, 0.65)";
    ctx.fillText(`0${lineIdx + 1}`, pad + 26, y);

    // Syntax-highlighted tokens
    ctx.font = codeFont;
    let cursorX = pad + 64;
    for (const token of tokens) {
      ctx.fillStyle = getTokenColor(token.kind, isLight);
      ctx.fillText(token.text, cursorX, y);
      cursorX += ctx.measureText(token.text).width;
    }
  });

  ctx.restore();

  // Crisp translucent outer glass border
  drawRoundedRect(ctx, pad + 1, pad + 1, cardW - 2, cardH - 2, radius);
  ctx.strokeStyle = isLight
    ? "rgba(2, 132, 199, 0.34)"
    : "rgba(34, 211, 238, 0.34)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function FloatingCodeBlocks({ isLight }: { isLight: boolean }) {
  const containerRef = useRef<THREE.Group>(null);
  const cardRefs = useRef<(THREE.Mesh | null)[]>([]);
  const { viewport } = useThree();

  const sharedGeometry = useMemo(() => new THREE.PlaneGeometry(2.28, 1.0), []);

  useEffect(() => {
    return () => {
      sharedGeometry.dispose();
    };
  }, [sharedGeometry]);

  const textures = useMemo(() => {
    return CODE_BLOCK_SPECS.map((spec) => createCodeBlockTexture(spec, isLight));
  }, [isLight]);

  useEffect(() => {
    return () => {
      textures.forEach((tex) => tex?.dispose());
    };
  }, [textures]);

  const cardMotion = useMemo(() => {
    const rng = mulberry32(20260421);
    return CODE_BLOCK_SPECS.map((spec) => {
      const [bx, by, bz] = spec.pos;
      // Depth factor: 0 (deepest at -6.5) to 1 (closest at -2.2)
      const depthNorm = THREE.MathUtils.clamp((bz + 6.5) / 4.3, 0, 1);
      return {
        baseX: bx,
        baseY: by,
        baseZ: bz,
        driftSpeed: 0.24 + rng() * 0.22,
        driftAmp: 0.14 + rng() * 0.14,
        driftPhase: rng() * Math.PI * 2,
        baseRotY: -bx * 0.042 + (rng() - 0.5) * 0.06,
        baseRotX: by * 0.025 + (rng() - 0.5) * 0.04,
        baseRotZ: (rng() - 0.5) * 0.055,
        parallax: 0.18 + depthNorm * 0.34,
        darkOpacity: 0.29 + depthNorm * 0.15,
        lightOpacity: 0.33 + depthNorm * 0.16,
      };
    });
  }, []);

  const spreadFactor = viewport.width < 6.4 ? 0.78 : 1;

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const px = state.pointer.x;
    const py = state.pointer.y;

    if (containerRef.current) {
      containerRef.current.rotation.y = THREE.MathUtils.damp(
        containerRef.current.rotation.y,
        px * 0.065,
        2.4,
        delta
      );
      containerRef.current.rotation.x = THREE.MathUtils.damp(
        containerRef.current.rotation.x,
        -py * 0.045,
        2.4,
        delta
      );
    }

    for (let i = 0; i < CODE_BLOCK_SPECS.length; i++) {
      const mesh = cardRefs.current[i];
      if (!mesh) continue;
      const m = cardMotion[i];

      const driftY = Math.sin(t * m.driftSpeed + m.driftPhase) * m.driftAmp;
      const driftX = Math.cos(t * m.driftSpeed * 0.72 + m.driftPhase) * (m.driftAmp * 0.42);

      const targetX = m.baseX * spreadFactor + driftX - px * m.parallax;
      const targetY = m.baseY + driftY - py * (m.parallax * 0.7);

      mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, 2.8, delta);
      mesh.position.y = THREE.MathUtils.damp(mesh.position.y, targetY, 2.8, delta);

      const targetRotY =
        m.baseRotY + Math.sin(t * 0.32 + m.driftPhase) * 0.045 + px * 0.08;
      const targetRotX =
        m.baseRotX + Math.cos(t * 0.28 + m.driftPhase) * 0.03 - py * 0.06;

      mesh.rotation.y = THREE.MathUtils.damp(mesh.rotation.y, targetRotY, 3.0, delta);
      mesh.rotation.x = THREE.MathUtils.damp(mesh.rotation.x, targetRotX, 3.0, delta);
    }
  });

  return (
    <group ref={containerRef}>
      {CODE_BLOCK_SPECS.map((spec, idx) => {
        const texture = textures[idx];
        const m = cardMotion[idx];
        return (
          <mesh
            key={spec.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            geometry={sharedGeometry}
            position={[m.baseX * spreadFactor, m.baseY, m.baseZ]}
            rotation={[m.baseRotX, m.baseRotY, m.baseRotZ]}
            scale={spec.scale * (spreadFactor < 1 ? 0.84 : 1)}
          >
            <meshBasicMaterial
              map={texture ?? undefined}
              transparent
              opacity={isLight ? m.lightOpacity : m.darkOpacity}
              depthWrite={false}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function StudioEnvironment({ isLight }: { isLight: boolean }) {
  return (
    <Environment key={isLight ? "light-studio" : "dark-studio"} resolution={128} frames={1}>
      {isLight ? (
        <>
          {/* Calm Studio Titanium & Ocean-Sapphire / Emerald Softboxes (never blinding white) */}
          <Lightformer
            form="rect"
            intensity={1.9}
            color="#E2ECF7"
            position={[0, 6, 4]}
            rotation={[Math.PI / 3, 0, 0]}
            scale={[10, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.1}
            color={LIGHT_PALETTE.sapphire}
            position={[6, 2, 3]}
            rotation={[0, -Math.PI / 2.5, 0]}
            scale={[6, 3, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.7}
            color={LIGHT_PALETTE.emerald}
            position={[-6, -2, 3]}
            rotation={[0, Math.PI / 2.5, 0]}
            scale={[6, 3, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.2}
            color="#CBD5E1"
            position={[0, -5, 2]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={8}
          />
        </>
      ) : (
        <>
          {/* Deep Bioluminescent Obsidian Aurora Studio Softboxes */}
          <Lightformer
            form="rect"
            intensity={2.7}
            color={DARK_PALETTE.cyan}
            position={[6, 3, 4]}
            rotation={[0, -Math.PI / 3, 0]}
            scale={[7, 3, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            color={DARK_PALETTE.violet}
            position={[-6, -2.5, 4]}
            rotation={[0, Math.PI / 3, 0]}
            scale={[7, 3, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.0}
            color={DARK_PALETTE.emerald}
            position={[0, 5.5, -3]}
            rotation={[Math.PI / 2.4, 0, 0]}
            scale={[8, 2.5, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.3}
            color="#E2E8F0"
            position={[0, 1, 7]}
            scale={4.5}
          />
        </>
      )}
    </Environment>
  );
}

function SceneRig({
  isLight,
  compact,
  progress,
}: {
  isLight: boolean;
  compact: boolean;
  progress?: React.MutableRefObject<number>;
}) {
  const keyLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    if (keyLightRef.current) {
      keyLightRef.current.position.x = THREE.MathUtils.damp(
        keyLightRef.current.position.x,
        5.2 + Math.cos(t * 0.45) * 1.25,
        3.5,
        delta
      );
      keyLightRef.current.position.y = THREE.MathUtils.damp(
        keyLightRef.current.position.y,
        3.4 + Math.sin(t * 0.5) * 1.0,
        3.5,
        delta
      );
    }
    if (rimLightRef.current) {
      rimLightRef.current.position.x = THREE.MathUtils.damp(
        rimLightRef.current.position.x,
        -5.2 + Math.sin(t * 0.4) * 1.2,
        3.5,
        delta
      );
      rimLightRef.current.position.y = THREE.MathUtils.damp(
        rimLightRef.current.position.y,
        -2.6 + Math.cos(t * 0.45) * 1.0,
        3.5,
        delta
      );
    }
  });

  return (
    <>
      <fog
        attach="fog"
        args={[isLight ? LIGHT_PALETTE.canvasFog : DARK_PALETTE.obsidian, 11.5, 26]}
      />

      <StudioEnvironment isLight={isLight} />

      {isLight ? (
        <>
          <ambientLight intensity={0.56} color="#E6EEF6" />
          <directionalLight position={[4, 6, 6]} intensity={1.75} color="#F1F5F9" />
          <pointLight
            ref={keyLightRef}
            position={[5.2, 3.4, 5]}
            intensity={42}
            distance={22}
            color={LIGHT_PALETTE.sapphire}
          />
          <pointLight
            ref={rimLightRef}
            position={[-5.2, -2.6, 4.5]}
            intensity={34}
            distance={22}
            color={LIGHT_PALETTE.emerald}
          />
          <directionalLight position={[-4, 3, -4]} intensity={0.85} color="#94A3B8" />
        </>
      ) : (
        <>
          <ambientLight intensity={0.4} color="#94A3B8" />
          <directionalLight position={[3, 5, 5]} intensity={1.2} color="#E2E8F0" />
          <pointLight
            ref={keyLightRef}
            position={[5.2, 3.4, 5]}
            intensity={74}
            distance={22}
            color={DARK_PALETTE.cyan}
          />
          <pointLight
            ref={rimLightRef}
            position={[-5.2, -2.6, 4.5]}
            intensity={64}
            distance={22}
            color={DARK_PALETTE.violet}
          />
          <pointLight
            position={[0, 5.2, -3.5]}
            intensity={50}
            distance={20}
            color={DARK_PALETTE.emerald}
          />
        </>
      )}

      <XennusMonogram isLight={isLight} compact={compact} progress={progress} />
      {!compact && <FloatingCodeBlocks isLight={isLight} />}

      {!compact && !isLight && (
        <Stars
          radius={55}
          depth={38}
          count={900}
          factor={2.6}
          saturation={0.2}
          fade
          speed={0.4}
        />
      )}
    </>
  );
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function MonogramFallback({ isLight }: { isLight: boolean }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden ${
        isLight ? "bg-slate-200/70" : "bg-[#060911]"
      }`}
      aria-hidden="true"
    >
      <div
        className={`absolute h-[360px] w-[360px] rounded-full blur-3xl ${
          isLight
            ? "bg-[radial-gradient(circle,rgba(2,132,199,0.2)_0%,rgba(5,150,105,0.12)_48%,transparent_72%)]"
            : "bg-[radial-gradient(circle,rgba(34,211,238,0.22)_0%,rgba(167,139,250,0.14)_45%,transparent_72%)]"
        }`}
      />
      <svg
        viewBox="-120 -120 240 240"
        className="relative h-44 w-44 opacity-85"
        fill="none"
      >
        <polygon
          points="0,-104 104,0 0,104 -104,0"
          stroke={isLight ? "#0284C7" : "#22D3EE"}
          strokeWidth="4"
          strokeOpacity="0.6"
        />
        <path
          d="M-44 -52 L-24 -52 L44 52 L24 52 Z"
          fill={isLight ? "#0F172A" : "#E2E8F0"}
          fillOpacity="0.85"
        />
        <path
          d="M12 -14 L44 -52 L24 -52 L4 -26 Z M-12 14 L-44 52 L-24 52 L-4 26 Z"
          fill={isLight ? "#0284C7" : "#34D399"}
          fillOpacity="0.9"
        />
        <polygon
          points="0,-12 9,0 0,12 -9,0"
          fill={isLight ? "#059669" : "#22D3EE"}
        />
      </svg>
    </div>
  );
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return true;
  }
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}

export default function HeroScene({ progress, compact = false }: HeroSceneProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [webglReady, setWebglReady] = useState<boolean>(detectWebGLSupport);

  if (!webglReady) {
    return <MonogramFallback isLight={isLight} />;
  }

  return (
    <WebGLErrorBoundary fallback={<MonogramFallback isLight={isLight} />}>
      <Canvas
        camera={{ position: [0, 0, compact ? 6.4 : 7.8], fov: compact ? 42 : 44 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isLight ? 1.02 : 1.18,
        }}
        onCreated={({ gl }) => {
          const domElement = gl.domElement;
          const handleContextLost = (event: Event) => {
            event.preventDefault();
            setWebglReady(false);
          };
          domElement.addEventListener("webglcontextlost", handleContextLost, false);
        }}
        className="!absolute inset-0"
      >
        <SceneRig isLight={isLight} compact={compact} progress={progress} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
