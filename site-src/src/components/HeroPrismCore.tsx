import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, MeshTransmissionMaterial, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

export type HeroCoreMode = 'assemble' | 'explode' | 'xray';

interface PrismSceneProps {
  mode: HeroCoreMode;
}

const PIN_ANGLES = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);
const SHARD_CONFIG = [
  { angle: 0.4, radius: 1.72, y: 0.48, scale: 0.13 },
  { angle: 1.95, radius: 1.78, y: -0.42, scale: 0.12 },
  { angle: 3.5, radius: 1.68, y: 0.36, scale: 0.15 },
  { angle: 5.05, radius: 1.75, y: -0.46, scale: 0.12 },
];

function RefractiveMechanicalCore({ mode }: PrismSceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Group>(null);
  const midRingRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const shardsRef = useRef<(THREE.Mesh | null)[]>([]);
  const pinsRef = useRef<(THREE.Mesh | null)[]>([]);

  const explodeFactor = useRef(0);
  const bgColor = useMemo(() => new THREE.Color('#040407'), []);

  const isXray = mode === 'xray';

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetExplode = mode === 'explode' ? 1 : 0;
    explodeFactor.current = THREE.MathUtils.lerp(explodeFactor.current, targetExplode, Math.min(1, dt * 4.5));
    const ex = explodeFactor.current;

    if (rootRef.current) {
      const targetRotY = THREE.MathUtils.clamp(state.pointer.x * 0.4, -0.52, 0.52);
      const targetRotX = THREE.MathUtils.clamp(-state.pointer.y * 0.26, -0.32, 0.32);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY + Math.sin(t * 0.32) * 0.09,
        Math.min(1, dt * 3),
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, Math.min(1, dt * 3));
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.12;
      outerRingRef.current.rotation.x = Math.PI * 0.16 + Math.sin(t * 0.28) * 0.1;
      outerRingRef.current.position.z = ex * 0.55;
      outerRingRef.current.scale.setScalar(1 + ex * 0.14);
    }

    if (midRingRef.current) {
      midRingRef.current.rotation.y = -t * 0.22;
      midRingRef.current.rotation.z = Math.PI * 0.34 + Math.cos(t * 0.25) * 0.14;
      midRingRef.current.position.z = -ex * 0.3;
      midRingRef.current.scale.setScalar(1 + ex * 0.09);
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.x = t * 0.34;
      innerRingRef.current.rotation.y = t * 0.2;
      innerRingRef.current.position.z = ex * 0.28;
    }

    if (crystalRef.current) {
      crystalRef.current.rotation.y = t * 0.22;
      crystalRef.current.rotation.x = Math.sin(t * 0.42) * 0.22 + 0.35;
      crystalRef.current.scale.setScalar(1 + ex * 0.06);
    }

    if (coreRef.current) {
      coreRef.current.rotation.y = -t * 0.7;
      coreRef.current.rotation.z = t * 0.45;
      coreRef.current.scale.setScalar(1 + Math.sin(t * 2.5) * 0.06 + ex * 0.24);
    }

    if (cageRef.current) {
      cageRef.current.rotation.y = t * 0.32;
      cageRef.current.rotation.x = -t * 0.24;
      cageRef.current.scale.setScalar(1 + ex * 0.28);
    }

    pinsRef.current.forEach((pin, idx) => {
      if (!pin) return;
      const a = PIN_ANGLES[idx];
      const baseR = 1.46;
      const radialOffset = baseR + ex * 0.38;
      pin.position.set(
        Math.cos(a) * radialOffset,
        Math.sin(a) * radialOffset,
        ex * ((idx % 2 === 0 ? 1 : -1) * 0.2),
      );
    });

    shardsRef.current.forEach((shard, idx) => {
      if (!shard) return;
      const cfg = SHARD_CONFIG[idx];
      const theta = cfg.angle + t * 0.25 * (idx % 2 === 0 ? 1 : -1);
      const r = cfg.radius + ex * 0.48;
      shard.position.set(
        Math.cos(theta) * r,
        cfg.y * (1 + ex * 0.35) + Math.sin(t * 1.3 + idx) * 0.07,
        Math.sin(theta) * r * 0.5 + ex * (idx % 2 === 0 ? 0.3 : -0.3),
      );
      shard.rotation.x = t * 0.7 + idx;
      shard.rotation.y = t * 0.5 + idx;
    });
  });

  return (
    <>
      {/* 精细微光背景折射丝带：远离外框保持虚化光轨，仅作玻璃棱面色散光源 */}
      <group position={[0.1, 0.1, -3.2]}>
        <mesh rotation={[0.4, 0.2, -0.35]}>
          <torusGeometry args={[1.65, 0.035, 16, 80, Math.PI * 0.9]} />
          <meshBasicMaterial color="#FF5A26" toneMapped={false} />
        </mesh>
        <mesh rotation={[-0.35, 0.4, 0.9]}>
          <torusGeometry args={[1.35, 0.025, 16, 80, Math.PI * 0.8]} />
          <meshBasicMaterial color="#7DD3FC" toneMapped={false} />
        </mesh>
      </group>

      <Float speed={1.3} rotationIntensity={0.12} floatIntensity={0.24}>
        <group ref={rootRef} position={[0, 0.02, 0]}>
          {/* 外层 CNC 拉丝钛金陀螺方位环 + 12 枚放射微紧固件 + 烧铜游标弧 */}
          <group ref={outerRingRef}>
            <mesh>
              <torusGeometry args={[1.46, 0.048, 24, 96]} />
              <meshStandardMaterial
                color={isXray ? '#FF8C5A' : '#3C404B'}
                metalness={isXray ? 0.2 : 0.95}
                roughness={isXray ? 0.45 : 0.16}
                wireframe={isXray}
              />
            </mesh>
            <mesh rotation={[0, 0, Math.PI * 0.15]}>
              <torusGeometry args={[1.55, 0.02, 16, 72, Math.PI * 0.5]} />
              <meshStandardMaterial
                color="#FF5A26"
                emissive="#FF5A26"
                emissiveIntensity={1.25}
                metalness={0.65}
                roughness={0.2}
                wireframe={isXray}
              />
            </mesh>
            <mesh rotation={[0, 0, Math.PI * 1.15]}>
              <torusGeometry args={[1.55, 0.02, 16, 72, Math.PI * 0.5]} />
              <meshStandardMaterial
                color="#FFB347"
                emissive="#FFB347"
                emissiveIntensity={0.95}
                metalness={0.7}
                roughness={0.2}
                wireframe={isXray}
              />
            </mesh>
            {PIN_ANGLES.map((angle, idx) => (
              <mesh
                key={idx}
                ref={(el) => {
                  pinsRef.current[idx] = el;
                }}
                position={[Math.cos(angle) * 1.46, Math.sin(angle) * 1.46, 0]}
                rotation={[0, 0, angle]}
              >
                <cylinderGeometry args={[0.026, 0.026, 0.11, 8]} />
                <meshStandardMaterial
                  color={idx % 3 === 0 ? '#FF8C5A' : '#E2E8F0'}
                  emissive={idx % 3 === 0 ? '#FF5A26' : '#000000'}
                  emissiveIntensity={idx % 3 === 0 ? 0.85 : 0}
                  metalness={0.92}
                  roughness={0.16}
                  wireframe={isXray}
                />
              </mesh>
            ))}
          </group>

          {/* 中层双定子电弧俯仰环 */}
          <group ref={midRingRef}>
            <mesh>
              <torusGeometry args={[1.18, 0.042, 24, 96]} />
              <meshStandardMaterial
                color={isXray ? '#FFB347' : '#646B7A'}
                metalness={isXray ? 0.2 : 0.95}
                roughness={isXray ? 0.45 : 0.14}
                wireframe={isXray}
              />
            </mesh>
            <mesh position={[1.18, 0, 0]}>
              <boxGeometry args={[0.13, 0.26, 0.14]} />
              <meshStandardMaterial color="#1F222A" metalness={0.92} roughness={0.22} wireframe={isXray} />
            </mesh>
            <mesh position={[-1.18, 0, 0]}>
              <boxGeometry args={[0.13, 0.26, 0.14]} />
              <meshStandardMaterial color="#1F222A" metalness={0.92} roughness={0.22} wireframe={isXray} />
            </mesh>
          </group>

          {/* 内层铂银光学承托细环 */}
          <group ref={innerRingRef}>
            <mesh>
              <torusGeometry args={[0.96, 0.018, 20, 84]} />
              <meshStandardMaterial
                color={isXray ? '#7DD3FC' : '#E2E8F0'}
                metalness={0.96}
                roughness={0.1}
                wireframe={isXray}
              />
            </mesh>
          </group>

          {/* 核心雕塑：多面体尖锐光学水晶棱镜（detail=0 形成清晰钻石切面与高透色散边缘） */}
          <mesh ref={crystalRef}>
            <icosahedronGeometry args={[0.82, 0]} />
            {isXray ? (
              <meshStandardMaterial color="#FF8C5A" emissive="#FF5A26" emissiveIntensity={1.0} wireframe />
            ) : (
              <MeshTransmissionMaterial
                background={bgColor}
                transmission={1}
                samples={4}
                resolution={256}
                thickness={0.78}
                roughness={0.02}
                ior={1.62}
                chromaticAberration={0.42}
                anisotropy={0.25}
                distortion={0.14}
                distortionScale={0.25}
                temporalDistortion={0.1}
                attenuationColor="#ffd8bf"
                attenuationDistance={5.5}
                color="#ffffff"
              />
            )}
          </mesh>

          {/* 水晶内部清晰可见的铜金结构笼与高能脉冲芯 */}
          <mesh ref={cageRef} rotation={[0.45, 0.65, 0]}>
            <icosahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial
              color="#FFB347"
              emissive="#FF8C5A"
              emissiveIntensity={1.35}
              metalness={0.8}
              roughness={0.18}
              wireframe
            />
          </mesh>

          <mesh ref={coreRef}>
            <octahedronGeometry args={[0.31, 0]} />
            <meshStandardMaterial
              color="#FFF4E6"
              emissive="#FF5A26"
              emissiveIntensity={2.8}
              roughness={0.12}
              metalness={0.25}
              wireframe={isXray}
            />
          </mesh>

          {/* 环绕外围四枚小型折射/钛金属菱形卫星 */}
          {SHARD_CONFIG.map((cfg, idx) => (
            <mesh
              key={idx}
              ref={(el) => {
                shardsRef.current[idx] = el;
              }}
              scale={cfg.scale}
            >
              <octahedronGeometry args={[1, 0]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#FFB347' : '#E2E8F0'}
                emissive={idx % 2 === 0 ? '#FF5A26' : '#38BDF8'}
                emissiveIntensity={idx % 2 === 0 ? 1.1 : 0.65}
                metalness={0.92}
                roughness={0.1}
                wireframe={isXray}
              />
            </mesh>
          ))}
        </group>
      </Float>

      <Sparkles count={48} scale={5.8} size={2.2} speed={0.28} opacity={0.7} color="#FFB347" />
    </>
  );
}

export function HeroPrismCore({ mode }: { mode: HeroCoreMode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!window.WebGLRenderingContext || (!c.getContext('webgl2') && !c.getContext('webgl'))) {
        setWebglOk(false);
      }
    } catch {
      setWebglOk(false);
    }

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReduced(mq.matches);
      const onChange = () => setReduced(mq.matches);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setVisible(entries[entries.length - 1].isIntersecting);
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className="relative h-full w-full select-none" data-cursor="拖拽 3D 核心">
      {webglOk ? (
        <Canvas
          dpr={[1, 2]}
          frameloop={visible && !reduced ? 'always' : 'demand'}
          camera={{ position: [0.25, 0.2, 6.25], fov: 35 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.4} />
          <directionalLight position={[5, 6, 4]} intensity={2.4} color="#fff7ed" />
          <directionalLight position={[-5, -2, 3]} intensity={1.15} color="#ff6a33" />
          <pointLight position={[0, 0, 2.4]} intensity={1.9} color="#ffb347" distance={6.5} />
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={3.8} color="#ffffff" scale={[10, 2.8, 1]} position={[0, 5, 2]} rotation={[Math.PI / 2, 0, 0]} />
            <Lightformer form="rect" intensity={2.8} color="#ff6b35" scale={[5, 6, 1]} position={[5, 1, 2]} target={[0, 0, 0]} />
            <Lightformer form="rect" intensity={2.2} color="#7dd3fc" scale={[5, 6, 1]} position={[-5, -1, 3]} target={[0, 0, 0]} />
            <Lightformer form="ring" intensity={2.0} color="#ffb347" scale={3.6} position={[0, -4, 1]} rotation={[-Math.PI / 2, 0, 0]} />
          </Environment>
          <RefractiveMechanicalCore mode={mode} />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={reduced ? false : true}
            autoRotateSpeed={0.35}
            minPolarAngle={Math.PI / 3.4}
            maxPolarAngle={Math.PI / 1.75}
          />
        </Canvas>
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_55%_45%,rgba(255,90,38,0.28),transparent_62%)]">
          <div className="h-56 w-56 rounded-full border border-[#FF5A26]/40 bg-[radial-gradient(circle,#FFB34744,#FF5A2622,transparent)] blur-sm" />
        </div>
      )}
    </div>
  );
}
