import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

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
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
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

  // 头部随鼠标轻柔追视 + MorphTarget 表情切换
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
    <group ref={group} position={[0, -1.62, 0]} scale={0.66}>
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
    <div className="relative flex flex-col justify-between rounded-3xl border border-white/10 bg-[#0A0A0E] p-4 sm:p-5 shadow-[0_24px_80px_rgba(0,0,0,0.6)]">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-neutral-400 uppercase">
          <span className="h-2 w-2 rounded-full bg-[#FF5A26] shadow-[0_0_10px_#FF5A26]" />
          <span>THREE.JS // ROBOTEXPRESSIVE.GLB (CC0)</span>
        </div>
        <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-neutral-300">
          拖拽旋转 · 动作 {action}
        </span>
      </div>

      <div className="relative h-[340px] sm:h-[400px] w-full rounded-2xl overflow-hidden bg-[radial-gradient(circle_at_50%_42%,rgba(255,140,90,0.17),rgba(24,24,34,0.45)_54%,transparent_76%)]">
        {webglOk ? (
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0.35, 1.05, 6.25], fov: 35 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <ambientLight intensity={0.45} />
            <directionalLight position={[4, 6, 5]} intensity={1.8} color="#fff7ed" castShadow />
            <directionalLight position={[-4, 3, -3]} intensity={0.85} color="#ff8552" />
            <Environment resolution={256} frames={1}>
              <Lightformer form="rect" intensity={2.6} color="#ffffff" scale={[8, 4, 1]} position={[0, 5, 2]} rotation={[Math.PI / 2, 0, 0]} />
              <Lightformer form="rect" intensity={1.6} color="#ffaa80" scale={[5, 5, 1]} position={[-5, 2, 3]} target={[0, 0, 0]} />
              <Lightformer form="rect" intensity={1.4} color="#dbeafe" scale={[5, 5, 1]} position={[5, 2, 2]} target={[0, 0, 0]} />
            </Environment>
            <Suspense fallback={null}>
              <ExpressiveRobotModel action={action} mood={mood} />
            </Suspense>
            <ContactShadows position={[0, -1.63, 0]} opacity={0.62} scale={6.5} blur={2.1} far={3.2} />
            <OrbitControls target={[0, -0.15, 0]} enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 3.2} maxPolarAngle={Math.PI / 1.95} />
          </Canvas>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400 font-mono">
            WebGL 不可用 · 已保留协同交互面板
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2.5 pt-3 border-t border-white/10">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="切换 3D 骨骼小人动作">
          {actionList.map((item) => {
            const active = action === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onActionChange(item.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-[#FF5A26] text-white shadow-[0_0_20px_rgba(255,90,38,0.45)]'
                    : 'border border-white/10 bg-white/5 text-neutral-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" role="group" aria-label="切换面部表情">
            <span className="font-mono text-[11px] text-neutral-500 mr-1">表情</span>
            {moodList.map((m) => {
              const active = mood === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => onMoodChange(m.key)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    active ? 'bg-white text-black font-semibold' : 'bg-white/5 text-neutral-400 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-neutral-500">mrdoob/three.js 官方可动骨骼模型</span>
        </div>
      </div>
    </div>
  );
}
