import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer, MeshTransmissionMaterial, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

export type HeroCoreMode = 'assemble' | 'explode' | 'xray';

interface PrismSceneProps {
  mode: HeroCoreMode;
}

const PIN_ANGLES = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);
const SHARD_CONFIG = [
  { angle: 0.4, radius: 1.72, y: 0.48, scale: 0.14, color: '#FF5A36' },
  { angle: 1.95, radius: 1.78, y: -0.42, scale: 0.13, color: '#0EA5E9' },
  { angle: 3.5, radius: 1.68, y: 0.36, scale: 0.15, color: '#10B981' },
  { angle: 5.05, radius: 1.75, y: -0.46, scale: 0.13, color: '#8B5CF6' },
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
  const bgColor = useMemo(() => new THREE.Color('#FAF8F4'), []);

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
      midRingRef.current.rotation.x = Math.PI * 0.34 + Math.cos(t * 0.25) * 0.12;
      midRingRef.current.rotation.z = Math.PI * 0.18 + Math.sin(t * 0.22) * 0.1;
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
      {/* 置于晶体背后远景的多巴胺光带：供折射材质透过玻璃生成明快二向色散光彩 */}
      <group position={[0.05, 0.05, -3.1]}>
        <mesh rotation={[0.38, 0.22, -0.35]}>
          <torusGeometry args={[1.58, 0.045, 16, 80, Math.PI * 0.92]} />
          <meshBasicMaterial color="#FF5A36" toneMapped={false} />
        </mesh>
        <mesh rotation={[-0.32, 0.38, 0.95]}>
          <torusGeometry args={[1.3, 0.036, 16, 80, Math.PI * 0.85]} />
          <meshBasicMaterial color="#0EA5E9" toneMapped={false} />
        </mesh>
        <mesh rotation={[0.15, -0.45, 1.85]}>
          <torusGeometry args={[1.05, 0.028, 16, 80, Math.PI * 0.75]} />
          <meshBasicMaterial color="#10B981" toneMapped={false} />
        </mesh>
      </group>

      <Float speed={1.3} rotationIntensity={0.12} floatIntensity={0.22}>
        <group ref={rootRef} position={[0.14, 0.06, 0]} scale={0.93}>
          {/* 外层香槟银拉丝陀螺方位环 + 12 枚放射微紧固件 + 多巴胺双色游标弧 */}
          <group ref={outerRingRef}>
            <mesh>
              <torusGeometry args={[1.46, 0.026, 24, 96]} />
              <meshStandardMaterial
                color={isXray ? '#0EA5E9' : '#DCE2EC'}
                metalness={isXray ? 0.2 : 0.62}
                roughness={isXray ? 0.45 : 0.24}
                wireframe={isXray}
              />
            </mesh>
            <mesh rotation={[0, 0, Math.PI * 0.15]}>
              <torusGeometry args={[1.54, 0.02, 16, 72, Math.PI * 0.5]} />
              <meshStandardMaterial
                color="#FF5A36"
                emissive="#FF5A36"
                emissiveIntensity={0.45}
                metalness={0.55}
                roughness={0.22}
                wireframe={isXray}
              />
            </mesh>
            <mesh rotation={[0, 0, Math.PI * 1.15]}>
              <torusGeometry args={[1.54, 0.02, 16, 72, Math.PI * 0.5]} />
              <meshStandardMaterial
                color="#0EA5E9"
                emissive="#0EA5E9"
                emissiveIntensity={0.4}
                metalness={0.55}
                roughness={0.22}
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
                <cylinderGeometry args={[0.022, 0.022, 0.09, 8]} />
                <meshStandardMaterial
                  color={idx % 3 === 0 ? '#FF5A36' : '#CBD5E1'}
                  metalness={0.6}
                  roughness={0.22}
                  wireframe={isXray}
                />
              </mesh>
            ))}
          </group>

          {/* 中层暖钛珍珠俯仰环 + 双珊瑚橙阳极氧化卡钳块 */}
          <group ref={midRingRef}>
            <mesh>
              <torusGeometry args={[1.18, 0.022, 24, 96]} />
              <meshStandardMaterial
                color={isXray ? '#1E293B' : '#B8C2D4'}
                metalness={isXray ? 0.2 : 0.58}
                roughness={isXray ? 0.45 : 0.24}
                wireframe={isXray}
              />
            </mesh>
            <mesh position={[1.18, 0, 0]}>
              <boxGeometry args={[0.09, 0.16, 0.09]} />
              <meshStandardMaterial color="#FF5A36" metalness={0.45} roughness={0.28} wireframe={isXray} />
            </mesh>
            <mesh position={[-1.18, 0, 0]}>
              <boxGeometry args={[0.09, 0.16, 0.09]} />
              <meshStandardMaterial color="#0EA5E9" metalness={0.45} roughness={0.28} wireframe={isXray} />
            </mesh>
          </group>

          {/* 内层镜面铬银光学承托细环 */}
          <group ref={innerRingRef}>
            <mesh>
              <torusGeometry args={[0.96, 0.018, 20, 84]} />
              <meshStandardMaterial
                color={isXray ? '#FF5A36' : '#CBD5E1'}
                metalness={0.95}
                roughness={0.1}
                wireframe={isXray}
              />
            </mesh>
          </group>

          {/* 中心光学多面体玻璃棱镜（浅底白棚下的高色散钻石水晶切面） */}
          <mesh ref={crystalRef}>
            <icosahedronGeometry args={[0.84, 0]} />
            {isXray ? (
              <meshStandardMaterial color="#0EA5E9" emissive="#0284C7" emissiveIntensity={0.6} wireframe />
            ) : (
              <MeshTransmissionMaterial
                background={bgColor}
                transmission={1}
                samples={4}
                resolution={256}
                thickness={0.95}
                roughness={0.02}
                ior={1.58}
                chromaticAberration={0.48}
                anisotropy={0.25}
                distortion={0.14}
                distortionScale={0.26}
                temporalDistortion={0.1}
                attenuationColor="#ffdac2"
                attenuationDistance={3.8}
                color="#ffffff"
              />
            )}
          </mesh>

          {/* 水晶内部包裹的高饱和丁香紫结构笼 + 珊瑚橘高能内芯 */}
          <mesh ref={cageRef} rotation={[0.45, 0.65, 0]}>
            <icosahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial
              color="#8B5CF6"
              emissive="#7C3AED"
              emissiveIntensity={0.65}
              metalness={0.75}
              roughness={0.2}
              wireframe
            />
          </mesh>

          <mesh ref={coreRef}>
            <octahedronGeometry args={[0.31, 0]} />
            <meshStandardMaterial
              color="#FF5A36"
              emissive="#FF5A36"
              emissiveIntensity={1.65}
              roughness={0.15}
              metalness={0.25}
              wireframe={isXray}
            />
          </mesh>

          {/* 外围 4 枚多巴胺亮色几何晶体卫星 */}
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
                color={cfg.color}
                emissive={cfg.color}
                emissiveIntensity={0.35}
                metalness={0.8}
                roughness={0.14}
                wireframe={isXray}
              />
            </mesh>
          ))}
        </group>
      </Float>

      <ContactShadows position={[0, -2.02, 0]} opacity={0.22} scale={6.8} blur={2.4} far={3.8} color="#1e293b" />
      <Sparkles count={40} scale={5.6} size={2.4} speed={0.26} opacity={0.48} color="#FF5A36" />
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
    <div ref={wrapRef} className="relative h-full w-full select-none" data-cursor="拖拽 3D 棱镜">
      {webglOk ? (
        <Canvas
          dpr={[1, 2]}
          frameloop={visible && !reduced ? 'always' : 'demand'}
          camera={{ position: [0.05, 0.22, 6.45], fov: 35 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.92} />
          <directionalLight position={[5, 6, 4]} intensity={2.3} color="#ffffff" />
          <directionalLight position={[-5, -2, 3]} intensity={1.15} color="#38bdf8" />
          <pointLight position={[0, 1.5, 2.6]} intensity={1.4} color="#ff5a36" distance={7} />
          <Environment resolution={256} frames={1}>
            <Lightformer form="circle" intensity={2.2} color="#FAF8F4" scale={18} position={[0, 0, 5]} rotation={[0, Math.PI, 0]} />
            <Lightformer form="circle" intensity={2.0} color="#FFFBF4" scale={18} position={[0, 0, -5]} />
            <Lightformer form="rect" intensity={3.2} color="#ffffff" scale={[10, 3, 1]} position={[0, 5, 2]} rotation={[Math.PI / 2, 0, 0]} />
            <Lightformer form="rect" intensity={2.6} color="#ff6b4a" scale={[5, 6, 1]} position={[5, 1, 2]} target={[0, 0, 0]} />
            <Lightformer form="rect" intensity={2.2} color="#38bdf8" scale={[5, 6, 1]} position={[-5, -1, 3]} target={[0, 0, 0]} />
            <Lightformer form="ring" intensity={1.8} color="#a78bfa" scale={3.6} position={[0, -4, 1]} rotation={[-Math.PI / 2, 0, 0]} />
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
        <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_55%_45%,rgba(255,90,54,0.16),rgba(14,165,233,0.1)_35%,transparent_65%)]">
          <div className="h-56 w-56 rounded-full border border-black/10 bg-white/75 backdrop-blur-xl shadow-xl" />
        </div>
      )}
    </div>
  );
}
