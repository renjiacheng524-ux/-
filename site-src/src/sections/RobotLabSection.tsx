import { forwardRef, useRef, useState } from 'react';
import { Bot, CheckCircle2, Code2, Cpu, Layers, Sparkles, Zap } from 'lucide-react';
import { AnimatedBeam } from '@/components/ui/animated-beam';
import { BorderBeam } from '@/components/ui/border-beam';
import { BlurFade } from '@/components/ui/blur-fade';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { SplineScene } from '@/components/ui/splite';
import { RobotExpressiveStage, type RobotAction, type RobotMood } from '@/components/RobotExpressiveStage';
import { SQUAD_SCENARIOS, type SquadScenario } from '@/data/portfolio';
import { cn } from '@/lib/utils';

type LabEngine = 'three' | 'spline';

const NodeBox = forwardRef<
  HTMLButtonElement,
  {
    active?: boolean;
    label: string;
    sub: string;
    icon: React.ReactNode;
    accentClass?: string;
    onClick: () => void;
    className?: string;
  }
>(({ active, label, sub, icon, accentClass, onClick, className }, ref) => (
  <button
    ref={ref}
    type="button"
    data-cursor="触发动作"
    onClick={onClick}
    className={cn(
      'relative z-10 flex flex-col items-center gap-1.5 rounded-2xl border px-3.5 py-3 text-center transition-all cursor-pointer shadow-xs',
      active
        ? 'border-[#FF5A36]/75 bg-[#FFF6F2] shadow-[0_10px_28px_rgba(255,90,54,0.14)]'
        : 'border-black/[0.08] bg-white hover:border-black/20',
      className,
    )}
  >
    <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl border border-black/[0.06]', accentClass ?? 'bg-[#FAF8F4]')}>
      {icon}
    </div>
    <span className="font-display text-xs font-semibold text-[#141418]">{label}</span>
    <span className="font-mono text-[10px] text-neutral-500 line-clamp-1 max-w-[125px]">{sub}</span>
  </button>
));
NodeBox.displayName = 'NodeBox';

export function RobotLabSection({
  robotAction,
  robotMood,
  onActionChange,
  onMoodChange,
  onNotify,
}: {
  robotAction: RobotAction;
  robotMood: RobotMood;
  onActionChange: (a: RobotAction) => void;
  onMoodChange: (m: RobotMood) => void;
  onNotify: (msg: string) => void;
}) {
  const [engine, setEngine] = useState<LabEngine>('three');
  const [scenarioId, setScenarioId] = useState<SquadScenario['id']>('lab');
  const [focusedStep, setFocusedStep] = useState<number>(0);
  const [pulseCount, setPulseCount] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const plannerRef = useRef<HTMLButtonElement>(null);
  const mechaRef = useRef<HTMLButtonElement>(null);
  const pythonRef = useRef<HTMLButtonElement>(null);
  const qaRef = useRef<HTMLButtonElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);

  const scenario = SQUAD_SCENARIOS.find((s) => s.id === scenarioId) ?? SQUAD_SCENARIOS[0];

  const handleSelectScenario = (next: SquadScenario) => {
    setScenarioId(next.id);
    setFocusedStep(0);
    setEngine('three');
    onActionChange(next.robotAction);
    onNotify(`已切换场景「${next.label}」，骨骼小人同步动作：${next.robotAction}`);
  };

  const handleTriggerSynergy = () => {
    setPulseCount((c) => c + 1);
    setEngine('three');
    onActionChange('Dance');
    onMoodChange('Surprised');
    onNotify(`协同推演已触发：${scenario.outcome.title}`);
  };

  const triggerNodeAction = (stepIndex: number, action: RobotAction) => {
    setFocusedStep(stepIndex);
    setEngine('three');
    onActionChange(action);
  };

  return (
    <section
      id="robot-lab"
      className="relative bg-[#F3F6FA] text-[#141418] py-20 sm:py-28 border-b border-black/[0.08]"
      aria-labelledby="robotLabHeading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#10B981] uppercase font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                <span>03 / INTERACTIVE 3D LAB · THREE.JS × SPLINE</span>
              </div>
              <h2
                id="robotLabHeading"
                className="mt-3 font-display text-3xl font-bold leading-[1.16] tracking-[-0.015em] text-[#141418] sm:text-4xl lg:text-[42px]"
              >
                白棚双引擎<span className="mx-1.5 text-[#FF5A36]">3D</span>小人与
                <br className="hidden sm:block" />
                多智能体光束中枢
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#52525B] sm:text-base">
              左侧默认在纯净白棚呈现 <code className="font-mono text-[#141418] font-medium">Three.js RobotExpressive.glb</code> 可动骨骼人，亦可一键切至 <code className="font-mono text-[#141418] font-medium">21st.dev Spline 3D</code> 雕塑展柜；点击右侧智能体节点实时联动动作。
            </p>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* 左：双引擎切换胶囊 + 3D 互动舞台 */}
          <div className="lg:col-span-6 flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.08] bg-white p-2 shadow-xs">
              <div className="grid w-full grid-cols-2 gap-1.5 sm:flex sm:w-auto sm:items-center" role="group" aria-label="切换左侧 3D 引擎">
                <button
                  type="button"
                  data-engine="three"
                  data-cursor="骨骼动作"
                  onClick={() => setEngine('three')}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-all cursor-pointer',
                    engine === 'three'
                      ? 'bg-[#FF5A36] text-white font-semibold shadow-[0_6px_18px_rgba(255,90,54,0.3)]'
                      : 'text-neutral-500 hover:bg-[#FAF8F4] hover:text-[#141418]',
                  )}
                >
                  <Bot className="h-3.5 w-3.5 shrink-0" />
                  <span>Three.js 骨骼人</span>
                </button>
                <button
                  type="button"
                  data-engine="spline"
                  data-cursor="雕塑追视"
                  onClick={() => setEngine('spline')}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-all cursor-pointer',
                    engine === 'spline'
                      ? 'bg-[#141418] text-white font-semibold shadow-sm'
                      : 'text-neutral-500 hover:bg-[#FAF8F4] hover:text-[#141418]',
                  )}
                >
                  <Layers className="h-3.5 w-3.5 shrink-0" />
                  <span>Spline 3D 雕塑</span>
                </button>
              </div>
              <span className="hidden sm:inline font-mono text-[10px] tracking-[0.12em] text-neutral-400 pr-2">
                {engine === 'three' ? '14 CLIPS · 3 MORPHS' : 'CURSOR TRACKING'}
              </span>
            </div>

            {engine === 'three' ? (
              <RobotExpressiveStage
                action={robotAction}
                mood={robotMood}
                onActionChange={onActionChange}
                onMoodChange={onMoodChange}
              />
            ) : (
              <div
                data-cursor="移动鼠标追视"
                className="relative flex flex-col justify-between rounded-3xl border border-black/[0.08] bg-white p-4 sm:p-5 shadow-[0_22px_60px_rgba(15,23,42,0.06)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/[0.07]">
                  <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-neutral-500 uppercase">
                    <span className="h-2 w-2 rounded-full bg-[#0EA5E9] shadow-[0_0_8px_rgba(14,165,233,0.55)]" />
                    <span>21ST.DEV // SERAFIM SPLINEBOT</span>
                  </div>
                  <span className="rounded-md border border-black/[0.08] bg-[#FAF8F4] px-2.5 py-1 font-mono text-[11px] text-[#27272A]">
                    黑曜展柜模式 · 鼠标追视
                  </span>
                </div>

                {/* 博物馆展柜模式保留碳黑金属质感反衬 */}
                <div className="relative h-[400px] sm:h-[440px] w-full overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_62%_64%_at_50%_46%,rgba(14,165,233,0.22),rgba(255,90,54,0.10)_50%,#11131A_82%)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.24) 1px, transparent 1px)',
                      backgroundSize: '26px 26px',
                    }}
                  />
                  <SplineScene scene="./models/robot.splinecode" className="relative z-10 h-full w-full" />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/[0.07] font-mono text-[11px] text-neutral-500">
                  <span>实时加载自 ./models/robot.splinecode</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEngine('three');
                      onActionChange('Wave');
                    }}
                    className="text-[#FF5A36] hover:underline font-medium cursor-pointer"
                  >
                    返回白棚骨骼编排 →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 右：白瓷 Magic UI AnimatedBeam + BorderBeam 协同蓝图 */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.08] bg-white p-2 shadow-xs">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="切换协同场景">
                {SQUAD_SCENARIOS.map((item) => {
                  const active = item.id === scenario.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectScenario(item)}
                      className={cn(
                        'rounded-xl px-3.5 py-2 text-xs font-medium transition-all cursor-pointer',
                        active
                          ? 'bg-[#141418] text-white font-semibold'
                          : 'text-neutral-500 hover:bg-[#FAF8F4] hover:text-[#141418]',
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <ShimmerButton
                type="button"
                data-cursor="触发协作"
                onClick={handleTriggerSynergy}
                shimmerColor="#FEF08A"
                background="#FF5A36"
                className="px-4 py-2 text-xs font-semibold border-[#FF5A36]/20 shadow-[0_8px_22px_rgba(255,90,54,0.28)]"
              >
                <span className="flex items-center gap-1.5 text-white">
                  <Zap className="h-3.5 w-3.5" />
                  <span>启动协同推演</span>
                </span>
              </ShimmerButton>
            </div>

            {/* 白瓷 Magic UI AnimatedBeam 节点网络图 */}
            <div
              ref={containerRef}
              className="relative flex min-h-[300px] w-full flex-col justify-between rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-8 overflow-hidden shadow-[0_18px_50px_rgba(15,23,42,0.05)]"
            >
              <div className="relative z-10 flex items-center justify-between gap-4">
                <NodeBox
                  ref={plannerRef}
                  active={focusedStep === 0}
                  label={scenario.steps[0].role}
                  sub="LLM 任务拆解"
                  accentClass="bg-amber-50 border-amber-200/80"
                  icon={<Sparkles className="h-5 w-5 text-[#F59E0B]" />}
                  onClick={() => triggerNodeAction(0, 'Yes')}
                />
                <NodeBox
                  ref={mechaRef}
                  active={focusedStep === 1}
                  label={scenario.steps[1].role}
                  sub="SolidWorks / STM32"
                  accentClass="bg-orange-50 border-orange-200/80"
                  icon={<Cpu className="h-5 w-5 text-[#FF5A36]" />}
                  onClick={() => triggerNodeAction(1, 'Walking')}
                />
              </div>

              <div className="relative z-10 my-5 flex justify-center">
                <div
                  ref={centerRef}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#FF5A36]/35 bg-gradient-to-br from-[#FFF4F0] to-[#F4F0FF] shadow-[0_10px_30px_rgba(255,90,54,0.18)]"
                >
                  <Bot className="h-8 w-8 text-[#FF5A36]" />
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-4">
                <NodeBox
                  ref={pythonRef}
                  active={focusedStep === 2}
                  label={scenario.steps[2].role}
                  sub="脚本与视觉识别"
                  accentClass="bg-sky-50 border-sky-200/80"
                  icon={<Code2 className="h-5 w-5 text-[#0EA5E9]" />}
                  onClick={() => triggerNodeAction(2, 'Wave')}
                />
                <NodeBox
                  ref={qaRef}
                  active={focusedStep === 3}
                  label={scenario.steps[3].role}
                  sub="压测与验收交付"
                  accentClass="bg-emerald-50 border-emerald-200/80"
                  icon={<CheckCircle2 className="h-5 w-5 text-[#10B981]" />}
                  onClick={() => triggerNodeAction(3, 'ThumbsUp')}
                />
              </div>

              <AnimatedBeam
                containerRef={containerRef}
                fromRef={plannerRef}
                toRef={centerRef}
                curvature={-36}
                pathColor="#CBD5E1"
                pathOpacity={0.75}
                pathWidth={2.5}
                gradientStartColor="#F59E0B"
                gradientStopColor="#FF5A36"
                duration={3}
              />
              <AnimatedBeam
                containerRef={containerRef}
                fromRef={mechaRef}
                toRef={centerRef}
                curvature={-36}
                reverse
                pathColor="#CBD5E1"
                pathOpacity={0.75}
                pathWidth={2.5}
                gradientStartColor="#FF5A36"
                gradientStopColor="#8B5CF6"
                duration={3.4}
              />
              <AnimatedBeam
                containerRef={containerRef}
                fromRef={pythonRef}
                toRef={centerRef}
                curvature={36}
                pathColor="#CBD5E1"
                pathOpacity={0.75}
                pathWidth={2.5}
                gradientStartColor="#0EA5E9"
                gradientStopColor="#FF5A36"
                duration={3.2}
              />
              <AnimatedBeam
                containerRef={containerRef}
                fromRef={qaRef}
                toRef={centerRef}
                curvature={36}
                reverse
                pathColor="#CBD5E1"
                pathOpacity={0.75}
                pathWidth={2.5}
                gradientStartColor="#10B981"
                gradientStopColor="#0EA5E9"
                duration={3.6}
              />
            </div>

            {/* 白瓷交付蓝图卡（Magic UI BorderBeam） */}
            <div className="relative rounded-3xl border border-black/[0.08] bg-white p-6 overflow-hidden shadow-[0_14px_38px_rgba(15,23,42,0.04)]">
              <BorderBeam size={110} duration={7} colorFrom="#FF5A36" colorTo="#0EA5E9" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md border border-[#FF5A36]/25 bg-[#FFF5F2] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#FF5A36]">
                  {pulseCount > 0 ? `协同推演完成 · #0${pulseCount}` : `节点聚焦 · ${scenario.steps[focusedStep].role}`}
                </span>
                <span className="font-mono text-[11px] text-neutral-400">点击节点可实时联动骨骼动作</span>
              </div>

              <h3 className="mt-3 font-display text-lg font-bold text-[#141418]">{scenario.outcome.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">
                {pulseCount > 0 ? scenario.outcome.desc : scenario.steps[focusedStep].detail}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {scenario.outcome.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-black/[0.07] bg-[#FAF8F4] px-2.5 py-1 font-mono text-[11px] text-[#3F3F46]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
