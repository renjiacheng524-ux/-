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
    <div className="relative flex flex-col justify-between rounded-3xl border border-black/[0.08] bg-white p-4 sm:p-5 shadow-[0_22px_60px_rgba(15,23,42,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/[0.07]">
        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-neutral-500 uppercase">
          <span className="h-2 w-2 rounded-full bg-[#FF5A36] shadow-[0_0_8px_rgba(255,90,54,0.55)]" />
          <span>THREE.JS // ROBOTEXPRESSIVE.GLB (CC0)</span>
        </div>
        <span className="rounded-md border border-black/[0.08] bg-[#FAF8F4] px-2.5 py-1 font-mono text-[11px] text-[#27272A]">
          拖拽旋转 · 动作 {action}
        </span>
      </div>

      {/* 明亮珍珠白摄影棚无影台：芒果黄手办质感小人配柔和地面阴影 */}
      <div
        data-cursor="拖拽旋转 3D"
        className="relative h-[340px] sm:h-[400px] w-full rounded-2xl overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#FFFFFF_0%,#F4F7FC_66%,#E9F0FA_100%)]"
      >
        {webglOk ? (
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0.35, 0.88, 6.05], fov: 35 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <ambientLight intensity={0.75} />
            <directionalLight position={[4, 6, 5]} intensity={2.1} color="#ffffff" castShadow />
            <directionalLight position={[-4, 3, -3]} intensity={0.9} color="#38bdf8" />
            <Environment resolution={256} frames={1}>
              <Lightformer form="rect" intensity={2.8} color="#ffffff" scale={[8, 4, 1]} position={[0, 5, 2]} rotation={[Math.PI / 2, 0, 0]} />
              <Lightformer form="rect" intensity={1.8} color="#ffaa80" scale={[5, 5, 1]} position={[-5, 2, 3]} target={[0, 0, 0]} />
              <Lightformer form="rect" intensity={1.6} color="#bae6fd" scale={[5, 5, 1]} position={[5, 2, 2]} target={[0, 0, 0]} />
            </Environment>
            <Suspense fallback={null}>
              <ExpressiveRobotModel action={action} mood={mood} />
            </Suspense>
            <ContactShadows position={[0, -1.27, 0]} opacity={0.38} scale={5.8} blur={2.2} far={3.2} color="#1e293b" />
            <OrbitControls target={[0, -0.22, 0]} enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 3.2} maxPolarAngle={Math.PI / 1.95} />
          </Canvas>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-neutral-500 font-mono">
            WebGL 不可用 · 已保留协同交互面板
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2.5 pt-3 border-t border-black/[0.07]">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="切换 3D 骨骼小人动作">
          {actionList.map((item) => {
            const active = action === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onActionChange(item.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#FF5A36] text-white shadow-[0_6px_18px_rgba(255,90,54,0.34)]'
                    : 'border border-black/[0.08] bg-[#FAF8F4] text-[#3F3F46] hover:border-black/20 hover:text-[#141418]'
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
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                    active ? 'bg-[#141418] text-white font-semibold' : 'bg-[#FAF8F4] text-neutral-500 hover:text-[#141418]'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-neutral-400">mrdoob/three.js 官方可动骨骼模型</span>
        </div>
      </div>
    </div>
  );
}
