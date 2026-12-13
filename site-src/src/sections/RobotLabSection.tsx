import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Check, CheckCircle2, Code2, Cpu, Printer, Sparkles, Zap } from 'lucide-react';
import { AnimatedBeam } from '@/components/ui/animated-beam';
import { BorderBeam } from '@/components/ui/border-beam';
import { BlurFade } from '@/components/ui/blur-fade';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { lazy, Suspense } from 'react';
import { StageBoundary } from '@/components/StageBoundary';
import type { RobotAction, RobotMood } from '@/components/RobotExpressiveStage';
import { SQUAD_SCENARIOS, type SquadScenario } from '@/data/portfolio';
import { soundEngine } from '@/lib/sound';
import { cn } from '@/lib/utils';

const RobotExpressiveStage = lazy(() =>
  import('@/components/RobotExpressiveStage').then((m) => ({ default: m.RobotExpressiveStage })),
);

function LazyStage(props: React.ComponentProps<typeof RobotExpressiveStage>) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setNear(entry.isIntersecting);
        if (entry.isIntersecting) setLoaded(true);
      },
      { rootMargin: '420px' },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="min-h-[580px]">
      {loaded && (
        <StageBoundary>
          <Suspense fallback={<p className="pt-24 text-center">加载机器人模型中…</p>}>
            <RobotExpressiveStage {...props} visible={near} />
          </Suspense>
        </StageBoundary>
      )}
    </div>
  );
}

const NodeBox = forwardRef<
  HTMLButtonElement,
  {
    active?: boolean;
    label: string;
    sub: string;
    icon: React.ReactNode;
    onClick: () => void;
    className?: string;
  }
>(({ active, label, sub, icon, onClick, className }, ref) => (
  <button
    ref={ref}
    type="button"
    data-cursor="触发动作"
    onClick={onClick}
    className={cn(
      'relative z-10 flex flex-col items-center gap-1.5 rounded-2xl border px-3.5 py-3 text-center transition-all cursor-pointer',
      active
        ? 'border-[#E85D2A]/80 bg-[#E85D2A]/12 shadow-[0_10px_28px_rgba(232,93,42,0.18)]'
        : 'border-white/10 bg-[#18181C] hover:border-white/25',
      className,
    )}
  >
    <div
      className={cn(
        'flex h-10 w-10 items-center justify-center rounded-xl border',
        active ? 'border-[#E85D2A]/45 bg-[#111114]' : 'border-white/[0.08] bg-[#111114]',
      )}
    >
      {icon}
    </div>
    <span className="font-display text-xs font-semibold text-[#E8E6E1]">{label}</span>
    <span className="font-mono text-[10px] text-[#9A9893] line-clamp-1 max-w-[125px]">{sub}</span>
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
  const [scenarioId, setScenarioId] = useState<SquadScenario['id']>('lab');
  const [focusedStep, setFocusedStep] = useState<number>(0);
  const [pulseCount, setPulseCount] = useState(0);
  const [visibleLines, setVisibleLines] = useState(5);
  const [receiptCopied, setReceiptCopied] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const plannerRef = useRef<HTMLButtonElement>(null);
  const mechaRef = useRef<HTMLButtonElement>(null);
  const pythonRef = useRef<HTMLButtonElement>(null);
  const qaRef = useRef<HTMLButtonElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);

  const scenario = SQUAD_SCENARIOS.find((s) => s.id === scenarioId) ?? SQUAD_SCENARIOS[0];

  const slipLines = useMemo(
    () => [
      `TASK  : ${scenario.frontTitle}`,
      `BUS_01: [LLM] ${scenario.steps[0].detail}`,
      `BUS_02: [CAD] ${scenario.steps[1].detail}`,
      `BUS_03: [CV ] ${scenario.steps[2].detail}`,
      `BUS_04: [QA ] ${scenario.steps[3].detail}`,
    ],
    [scenario],
  );

  // 热敏打印机逐行步进输出动效与微音效
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (pulseCount === 0 || reduced) {
      setVisibleLines(slipLines.length);
      return;
    }
    setVisibleLines(0);
    const timers: number[] = [];
    slipLines.forEach((_, idx) => {
      const t = window.setTimeout(
        () => {
          setVisibleLines(idx + 1);
          soundEngine.printerTick();
        },
        (idx + 1) * 110,
      );
      timers.push(t);
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [pulseCount, slipLines]);

  const handleSelectScenario = (next: SquadScenario) => {
    soundEngine.click();
    setScenarioId(next.id);
    setFocusedStep(0);
    setPulseCount((c) => c + 1);
    onActionChange(next.robotAction);
    onNotify(`已切换场景「${next.label}」，骨骼小人同步动作：${next.robotAction}`);
  };

  const handleTriggerSynergy = () => {
    soundEngine.relay(true);
    setPulseCount((c) => c + 1);
    onActionChange('Dance');
    onMoodChange('Surprised');
    onNotify(`协同推演已触发：正在热敏打印 ${scenario.outcome.title}`);
  };

  const triggerNodeAction = (stepIndex: number, action: RobotAction) => {
    soundEngine.click();
    setFocusedStep(stepIndex);
    onActionChange(action);
  };

  const handleCopySlip = async () => {
    soundEngine.stamp();
    const content = [
      `RJC-01 LAB RECEIPT // SLIP #0${Math.max(1, pulseCount)}`,
      ...slipLines,
      `RESULT: ${scenario.outcome.title}`,
      `TAGS  : ${scenario.outcome.tags.join(' | ')}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(content);
      setReceiptCopied(true);
      onNotify('热敏工程交付回执已盖章复制');
      window.setTimeout(() => setReceiptCopied(false), 2000);
    } catch {
      onNotify('请手动复制工程回执');
    }
  };

  return (
    <section
      id="robot-lab"
      className="relative bg-[#0D0D10] text-[#E8E6E1] py-16 sm:py-22 border-b border-white/[0.08]"
      aria-labelledby="robotLabHeading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#E85D2A] uppercase font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A]" />
                <span>03 / INTERACTIVE LAB</span>
              </div>
              <h2
                id="robotLabHeading"
                className="mt-3 font-display text-3xl font-bold leading-[1.16] tracking-[-0.015em] text-[#E8E6E1] sm:text-4xl lg:text-[42px]"
              >
                机器人与多智能体实验室
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#b2b1ae] sm:text-base">
              拖动机器人，试试不同的动作和表情。再选一个场景，看看四个角色如何分工，完成一次协作推演。
            </p>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* 左：黑曜工业摄影转台 3D 骨骼舞台 */}
          <div className="lg:col-span-6">
            <LazyStage
              action={robotAction}
              mood={robotMood}
              onActionChange={onActionChange}
              onMoodChange={onMoodChange}
            />
          </div>

          {/* 右：Magic UI AnimatedBeam 多智能体光束总线 + 实时热敏打印回执单 */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-2">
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
                          ? 'bg-[#E8E6E1] text-[#09090B] font-semibold'
                          : 'text-[#9A9893] hover:bg-white/[0.06] hover:text-[#E8E6E1]',
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <ShimmerButton
                type="button"
                data-cursor="热敏出单"
                onClick={handleTriggerSynergy}
                shimmerColor="#FAF8F4"
                background="#E85D2A"
                className="px-4 py-2 text-xs font-semibold border-white/15 shadow-[0_8px_22px_rgba(232,93,42,0.3)]"
              >
                <span className="flex items-center gap-1.5 text-white">
                  <Zap className="h-3.5 w-3.5" />
                  <span>启动协同推演</span>
                </span>
              </ShimmerButton>
            </div>

            {/* 黑曜阳极铝 Magic UI AnimatedBeam 节点网络图 */}
            <div
              ref={containerRef}
              data-cad-box=""
              data-cad-tag="AGENT_BUS // 4CH"
              className="relative flex min-h-[235px] w-full flex-col justify-between rounded-3xl border border-white/[0.09] bg-[#111114] p-5 sm:p-6 overflow-hidden"
            >
              <div className="relative z-10 flex items-center justify-between gap-4">
                <NodeBox
                  ref={plannerRef}
                  active={focusedStep === 0}
                  label={scenario.steps[0].role}
                  sub="LLM 任务拆解"
                  icon={
                    <Sparkles
                      className={cn('h-5 w-5', focusedStep === 0 ? 'text-[#E85D2A]' : 'text-[#E8E6E1]')}
                    />
                  }
                  onClick={() => triggerNodeAction(0, 'Yes')}
                />
                <NodeBox
                  ref={mechaRef}
                  active={focusedStep === 1}
                  label={scenario.steps[1].role}
                  sub="SolidWorks / STM32"
                  icon={
                    <Cpu className={cn('h-5 w-5', focusedStep === 1 ? 'text-[#E85D2A]' : 'text-[#E8E6E1]')} />
                  }
                  onClick={() => triggerNodeAction(1, 'Walking')}
                />
              </div>

              <div className="relative z-10 my-2.5 flex justify-center">
                <div
                  ref={centerRef}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E85D2A]/45 bg-[#18181C] shadow-[0_0_28px_rgba(232,93,42,0.2)]"
                >
                  <Bot className="h-8 w-8 text-[#E85D2A]" />
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-4">
                <NodeBox
                  ref={pythonRef}
                  active={focusedStep === 2}
                  label={scenario.steps[2].role}
                  sub="脚本与视觉识别"
                  icon={
                    <Code2
                      className={cn('h-5 w-5', focusedStep === 2 ? 'text-[#E85D2A]' : 'text-[#E8E6E1]')}
                    />
                  }
                  onClick={() => triggerNodeAction(2, 'Wave')}
                />
                <NodeBox
                  ref={qaRef}
                  active={focusedStep === 3}
                  label={scenario.steps[3].role}
                  sub="压测与验收交付"
                  icon={
                    <CheckCircle2
                      className={cn('h-5 w-5', focusedStep === 3 ? 'text-[#E85D2A]' : 'text-[#E8E6E1]')}
                    />
                  }
                  onClick={() => triggerNodeAction(3, 'ThumbsUp')}
                />
              </div>

              <AnimatedBeam
                containerRef={containerRef}
                fromRef={plannerRef}
                toRef={centerRef}
                curvature={-36}
                pathColor="rgba(243,240,234,0.14)"
                pathOpacity={0.8}
                pathWidth={2}
                gradientStartColor="#E85D2A"
                gradientStopColor="#F3F0EA"
                duration={3}
              />
              <AnimatedBeam
                containerRef={containerRef}
                fromRef={mechaRef}
                toRef={centerRef}
                curvature={-36}
                reverse
                pathColor="rgba(243,240,234,0.14)"
                pathOpacity={0.8}
                pathWidth={2}
                gradientStartColor="#E85D2A"
                gradientStopColor="#9A9893"
                duration={3.4}
              />
              <AnimatedBeam
                containerRef={containerRef}
                fromRef={pythonRef}
                toRef={centerRef}
                curvature={36}
                pathColor="rgba(243,240,234,0.14)"
                pathOpacity={0.8}
                pathWidth={2}
                gradientStartColor="#F3F0EA"
                gradientStopColor="#E85D2A"
                duration={3.2}
              />
              <AnimatedBeam
                containerRef={containerRef}
                fromRef={qaRef}
                toRef={centerRef}
                curvature={36}
                reverse
                pathColor="rgba(243,240,234,0.14)"
                pathOpacity={0.8}
                pathWidth={2}
                gradientStartColor="#E85D2A"
                gradientStopColor="#F3F0EA"
                duration={3.6}
              />
            </div>

            {/* 黑曜碳感实时热敏打印工程交付回执单 */}
            <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#111114] text-[#E8E6E1] shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
              <BorderBeam size={110} duration={7} colorFrom="#E85D2A" colorTo="#9A9893" />
              <div className="p-5 font-mono">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-white/15 pb-2.5 text-[10px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#E85D2A]">
                    <Printer className="h-3.5 w-3.5" />
                    <span>THERMAL SLIP // #RJC-{String(Math.max(1, pulseCount)).padStart(3, '0')}</span>
                  </span>
                  <button
                    type="button"
                    data-cursor="盖章复制"
                    onClick={handleCopySlip}
                    className="inline-flex items-center gap-1 rounded border border-white/15 bg-[#18181C] px-2.5 py-0.5 text-[10px] font-semibold text-[#E8E6E1] hover:border-[#E85D2A] hover:text-[#E85D2A] transition-colors cursor-pointer"
                  >
                    {receiptCopied ? <Check className="h-3 w-3 text-[#E85D2A]" /> : null}
                    <span>{receiptCopied ? 'STAMPED' : '撕下 / 复制回执'}</span>
                  </button>
                </div>

                <div className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-[#9A9893]">
                  {slipLines.map((line, i) => (
                    <div
                      key={`${scenario.id}-${i}`}
                      className={cn(
                        'transition-opacity duration-200',
                        i < visibleLines ? 'opacity-100' : 'opacity-15',
                        focusedStep + 1 === i &&
                          'bg-[#E85D2A]/16 px-1.5 py-0.5 rounded text-[#F3F0EA] font-semibold',
                      )}
                    >
                      {line}
                    </div>
                  ))}
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-white/15 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {scenario.outcome.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-[#18181C] border border-white/10 px-2 py-0.5 text-[10px] text-[#D4D2CD]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  {/* 精密模拟热敏回执条形码 */}
                  <div aria-hidden="true" className="flex h-4 items-stretch gap-[1.5px] opacity-65">
                    {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2].map((w, idx) => (
                      <span key={idx} style={{ width: `${w}px` }} className="bg-[#E8E6E1]/70" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
