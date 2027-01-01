"use client";

import { Float } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/** Положение курсора в диапазоне [-1, 1]; обновляется слушателем окна */
const pointer = { x: 0, y: 0 };

/** Равномерное (детерминированное) распределение точек по сфере */
function fibonacciSphere(count: number, radius: number) {
  const points: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    points.push(new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius));
  }
  return points;
}

/** Связи каждого узла с ближайшими соседями */
function buildEdges(points: THREE.Vector3[], neighbours: number, maxDist: number) {
  const seen = new Set<string>();
  const positions: number[] = [];
  points.forEach((p, i) => {
    points
      .map((q, j) => ({ j, d: p.distanceTo(q) }))
      .filter(({ j, d }) => j !== i && d <= maxDist)
      .sort((a, b) => a.d - b.d)
      .slice(0, neighbours)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) return;
        seen.add(key);
        const q = points[j];
        positions.push(p.x, p.y, p.z, q.x, q.y, q.z);
      });
  });
  return positions;
}

/** Радиальный градиент для ореола вокруг ядра */
function createGlowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(147, 197, 253, 0.55)");
    g.addColorStop(0.18, "rgba(59, 130, 246, 0.35)");
    g.addColorStop(0.45, "rgba(139, 92, 246, 0.12)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Френель: тёмно-синий центр и светлый край */
const coreVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const coreFragment = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float f = pow(1.0 - max(dot(vNormal, vView), 0.0), 1.6);
    vec3 deep = vec3(0.06, 0.12, 0.38);
    vec3 rim = vec3(0.55, 0.75, 1.0);
    vec3 violet = vec3(0.55, 0.36, 0.96);
    vec3 col = mix(deep, rim, f) + violet * f * (1.0 - f) * 0.8;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const RING_A = 2.3;
const RING_B = 2.0;

function Network({ nodeCount }: { nodeCount: number }) {
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const ringsA = useRef<THREE.Group>(null);
  const ringsB = useRef<THREE.Group>(null);
  const pulseA = useRef<THREE.Mesh>(null);
  const pulseB = useRef<THREE.Mesh>(null);
  const pulseC = useRef<THREE.Mesh>(null);

  const nodes = useMemo(() => fibonacciSphere(nodeCount, 1.7), [nodeCount]);
  const nodeGeometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(nodes), [nodes]);
  const edgeGeometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(buildEdges(nodes, 3, 0.95), 3));
    return g;
  }, [nodes]);

  const glowTexture = useMemo(() => createGlowTexture(), []);

  useEffect(
    () => () => {
      nodeGeometry.dispose();
      edgeGeometry.dispose();
      glowTexture.dispose();
    },
    [nodeGeometry, edgeGeometry, glowTexture],
  );

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const g = group.current;
    if (g) {
      g.rotation.y += d * 0.12;
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -pointer.y * 0.28, 0.035);
      g.position.x = THREE.MathUtils.lerp(g.position.x, pointer.x * 0.18, 0.035);
      g.position.y = THREE.MathUtils.lerp(g.position.y, pointer.y * 0.12, 0.035);
    }
    if (shell.current) {
      shell.current.rotation.x -= d * 0.06;
      shell.current.rotation.z += d * 0.04;
    }
    if (ringsA.current) ringsA.current.rotation.z += d * 0.1;
    if (ringsB.current) ringsB.current.rotation.z -= d * 0.07;
    pulseA.current?.position.set(Math.cos(t * 0.6) * RING_A, Math.sin(t * 0.6) * RING_A, 0);
    pulseB.current?.position.set(Math.cos(t * 0.6 + Math.PI) * RING_A, Math.sin(t * 0.6 + Math.PI) * RING_A, 0);
    pulseC.current?.position.set(Math.cos(-t * 0.45) * RING_B, Math.sin(-t * 0.45) * RING_B, 0);
  });

  return (
    <group ref={group}>
      {/* Ядро со свечением по краю и мягкий ореол */}
      <mesh>
        <sphereGeometry args={[0.5, 64, 64]} />
        <shaderMaterial vertexShader={coreVertex} fragmentShader={coreFragment} />
      </mesh>
      <sprite scale={[3.4, 3.4, 1]}>
        <spriteMaterial map={glowTexture} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>

      {/* Каркас */}
      <mesh ref={shell}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial color="#60A5FA" wireframe transparent opacity={0.3} depthWrite={false} />
      </mesh>

      {/* Сеть узлов */}
      <lineSegments geometry={edgeGeometry}>
        <lineBasicMaterial color="#8B5CF6" transparent opacity={0.32} depthWrite={false} />
      </lineSegments>
      <points geometry={nodeGeometry}>
        <pointsMaterial color="#DBEAFE" size={0.055} sizeAttenuation transparent opacity={0.95} depthWrite={false} />
      </points>

      {/* Орбиты с импульсами */}
      <group ref={ringsA} rotation={[1.15, 0.25, 0]}>
        <mesh>
          <torusGeometry args={[RING_A, 0.006, 8, 200]} />
          <meshBasicMaterial color="#3B82F6" transparent opacity={0.55} />
        </mesh>
        <mesh ref={pulseA}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshBasicMaterial color="#BFDBFE" />
        </mesh>
        <mesh ref={pulseB}>
          <sphereGeometry args={[0.035, 16, 16]} />
          <meshBasicMaterial color="#93C5FD" />
        </mesh>
      </group>
      <group ref={ringsB} rotation={[-0.9, -0.5, 0.3]}>
        <mesh>
          <torusGeometry args={[RING_B, 0.005, 8, 200]} />
          <meshBasicMaterial color="#8B5CF6" transparent opacity={0.5} />
        </mesh>
        <mesh ref={pulseC}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshBasicMaterial color="#DDD6FE" />
        </mesh>
      </group>
    </group>
  );
}

type Props = {
  onReady?: () => void;
  /** Упрощённый режим: меньше узлов и ниже плотность пикселей */
  lite?: boolean;
};

export default function HeroScene({ onReady, lite = false }: Props) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Не рендерим кадры, когда сцена вне экрана
  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Реакция на курсор без перехвата событий у кнопок
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div ref={wrapper} className="pointer-events-none absolute inset-0">
      <Canvas
        dpr={lite ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0, 6.4], fov: 42 }}
        gl={{ antialias: !lite, alpha: true, powerPreference: "low-power" }}
        frameloop={visible ? "always" : "never"}
        onCreated={() => onReady?.()}
        style={{ pointerEvents: "none" }}
      >
        <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.35}>
          <Network nodeCount={lite ? 40 : 72} />
        </Float>
      </Canvas>
    </div>
  );
}
