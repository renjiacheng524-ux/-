import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { soundEngine } from '@/lib/sound';

export type RobotAction = 'Idle' | 'Wave' | 'Dance' | 'Jump' | 'ThumbsUp' | 'Walking' | 'Yes';
export type RobotMood = 'Neutral' | 'Angry' | 'Surprised' | 'Sad';

interface RobotModelProps {
  action: RobotAction;
  mood: RobotMood;
}

function ExpressiveRobotModel({ action, mood }: RobotModelProps) {
  const group = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF('./models/RobotExpressive.glb');
  const { actions } = useAnimations(animations, group);

  const headMeshes = useMemo(() => {
    const found: THREE.Mesh[] = [];
    const styled = new Set<THREE.Material>();
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!m || styled.has(m)) return;
          styled.add(m);
          const std = m as THREE.MeshStandardMaterial;
          if (!std.color) return;
          if (std.name === 'Main') {
            std.color.set('#9E9A92');
            std.metalness = 0.62;
            std.roughness = 0.28;
            std.needsUpdate = true;
          } else if (std.name === 'Grey') {
            std.color.set('#E85D2A');
            std.metalness = 0.52;
            std.roughness = 0.28;
            std.needsUpdate = true;
          } else if (std.name === 'Black') {
            std.color.set('#0B0B0F');
            std.metalness = 0.85;
            std.roughness = 0.14;
            std.needsUpdate = true;
          }
        });
        if (mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
          found.push(mesh);
        }
      }
    });
    return found;
  }, [scene]);

  useEffect(() => {
    const target = actions[action] || actions.Idle;
    if (!target) return;

    Object.values(actions).forEach((act) => {
      if (act && act !== target && act.isRunning()) {
        act.fadeOut(0.28);
      }
    });

    const isOneShot = action === 'Jump' || action === 'Yes' || action === 'ThumbsUp' || action === 'Wave';
    target.reset();
    if (isOneShot) {
      target.setLoop(THREE.LoopOnce, 1);
      target.clampWhenFinished = true;
    } else {
      target.setLoop(THREE.LoopRepeat, Infinity);
    }
    target.fadeIn(0.28).play();
  }, [action, actions]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const targetRotY = THREE.MathUtils.clamp(state.pointer.x * 0.32, -0.45, 0.45);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, Math.min(1, delta * 3.5));

    headMeshes.forEach((mesh) => {
      const dict = mesh.morphTargetDictionary;
      const infl = mesh.morphTargetInfluences;
      if (!dict || !infl) return;
      (['Angry', 'Surprised', 'Sad'] as const).forEach((key) => {
        const idx = dict[key];
        if (idx !== undefined) {
          const want = mood === key ? 0.85 : 0;
          infl[idx] = THREE.MathUtils.lerp(infl[idx], want, Math.min(1, delta * 8));
        }
      });
    });
  });

  return (
    <group ref={group} position={[0, -1.26, 0]} scale={0.58}>
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload('./models/RobotExpressive.glb');

export function RobotExpressiveStage({
  action,
  mood,
  onActionChange,
  onMoodChange,
}: {
  action: RobotAction;
  mood: RobotMood;
  onActionChange: (a: RobotAction) => void;
  onMoodChange: (m: RobotMood) => void;
}) {
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!window.WebGLRenderingContext || (!c.getContext('webgl2') && !c.getContext('webgl'))) {
        setWebglOk(false);
      }
    } catch {
      setWebglOk(false);
    }
  }, []);

  const actionList: { key: RobotAction; label: string }[] = [
    { key: 'Wave', label: '招手 Wave' },
    { key: 'Dance', label: '舞动 Dance' },
    { key: 'ThumbsUp', label: '点赞 Like' },
    { key: 'Jump', label: '跳跃 Jump' },
    { key: 'Walking', label: '巡逻 Walk' },
    { key: 'Idle', label: '待机 Idle' },
  ];

  const moodList: { key: RobotMood; label: string }[] = [
    { key: 'Neutral', label: '默认' },
    { key: 'Surprised', label: '惊讶' },
    { key: 'Angry', label: '专注' },
    { key: 'Sad', label: '委屈' },
  ];

  return (
    <div
      data-cad-box=""
      data-cad-tag="RIG // THREE-R3F.GLB"
      className="relative flex flex-col justify-between rounded-3xl border border-white/[0.09] bg-[#111114] p-4 sm:p-5 shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[#9A9893] uppercase">
          <span className="h-2 w-2 rounded-full bg-[#E85D2A] shadow-[0_0_8px_rgba(232,93,42,0.75)]" />
          <span>THREE.JS // ROBOTEXPRESSIVE.GLB (CC0)</span>
        </div>
        <span className="rounded-md border border-white/10 bg-[#18181C] px-2.5 py-1 font-mono text-[11px] text-[#E8E6E1]">
          拖拽旋转 · 动作 {action}
        </span>
      </div>

      {/* 黑曜工业摄影转台：暖白顶箱柔光 + 铜橙侧逆光 */}
      <div
        data-cursor="拖拽旋转 3D"
        className="relative h-[340px] sm:h-[400px] w-full rounded-2xl overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#282830_0%,#15151A_56%,#0B0B0E_100%)]"
      >
        {webglOk ? (
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0.35, 0.88, 6.05], fov: 35 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <ambientLight intensity={0.72} />
            <directionalLight position={[4, 6, 5]} intensity={2.2} color="#ffffff" castShadow />
            <directionalLight position={[-4, 3, -3]} intensity={1.15} color="#E85D2A" />
            <Environment resolution={256} frames={1}>
              <Lightformer form="rect" intensity={2.8} color="#F3F0EA" scale={[8, 4, 1]} position={[0, 5, 2]} rotation={[Math.PI / 2, 0, 0]} />
              <Lightformer form="rect" intensity={2.1} color="#E85D2A" scale={[5, 5, 1]} position={[-5, 2, 3]} target={[0, 0, 0]} />
              <Lightformer form="rect" intensity={1.5} color="#E8E6E1" scale={[5, 5, 1]} position={[5, 2, 2]} target={[0, 0, 0]} />
            </Environment>
            <Suspense fallback={null}>
              <ExpressiveRobotModel action={action} mood={mood} />
            </Suspense>
            <ContactShadows position={[0, -1.27, 0]} opacity={0.55} scale={5.8} blur={2.1} far={3.2} color="#000000" />
            <OrbitControls target={[0, -0.22, 0]} enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 3.2} maxPolarAngle={Math.PI / 1.95} />
          </Canvas>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[#9A9893] font-mono">
            WebGL 不可用 · 已保留协同交互面板
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2.5 pt-3 border-t border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="切换 3D 骨骼小人动作">
          {actionList.map((item) => {
            const active = action === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  soundEngine.click();
                  onActionChange(item.key);
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#E85D2A] text-white shadow-[0_6px_18px_rgba(232,93,42,0.34)]'
                    : 'border border-white/10 bg-[#18181C] text-[#9A9893] hover:border-white/25 hover:text-[#E8E6E1]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" role="group" aria-label="切换面部表情">
            <span className="font-mono text-[11px] text-[#5C5B57] mr-1">表情</span>
            {moodList.map((m) => {
              const active = mood === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    soundEngine.click();
                    onMoodChange(m.key);
                  }}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                    active ? 'bg-[#E8E6E1] text-[#09090B] font-semibold' : 'bg-[#18181C] text-[#9A9893] hover:text-[#E8E6E1]'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-[#5C5B57]">mrdoob/three.js 可动骨骼控制台</span>
        </div>
      </div>
    </div>
  );
}
