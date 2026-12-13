import { useRef, useEffect, useState, lazy, Suspense } from 'react';
import { ArrowRight, Copy, Play, RotateCcw } from 'lucide-react';
import { PrecisionCadInstrument } from '@/components/PrecisionCadInstrument';
import { StageBoundary } from '@/components/StageBoundary';
import type { RobotAction, RobotMood } from '@/components/RobotExpressiveStage';
import { SQUAD_SCENARIOS } from '@/data/portfolio';
import { soundEngine } from '@/lib/sound';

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

const SplineScene = lazy(() => import('@/components/ui/splite').then((m) => ({ default: m.SplineScene })));
const modes = ['机器人', '机械核心', '追视模型', '齿轮仪'];
const actions: RobotAction[] = ['Yes', 'Walking', 'Wave', 'ThumbsUp'];
const names = ['社团招新', '视觉分拣', '事务自动化'];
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
  const [mode, setMode] = useState(0),
    [parts, split] = useState(false);
  const [index, choose] = useState(0),
    [step, select] = useState(-1),
    [running, play] = useState(false);
  const scenario = SQUAD_SCENARIOS[index];
  useEffect(() => {
    function switchRobot() {
      setMode(0);
    }
    window.addEventListener('rjc:robot', switchRobot);
    return () => window.removeEventListener('rjc:robot', switchRobot);
  }, []);
  function focus(i: number) {
    select(i);
    onActionChange(actions[i]);
    onMoodChange('Neutral');
    soundEngine.printerTick();
  }
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      if (step < 3) focus(step + 1);
      else {
        play(false);
        select(4);
        onActionChange('Dance');
        onMoodChange('Surprised');
        soundEngine.stamp();
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [running, step]);
  async function copy() {
    const text = [
      scenario.frontTitle,
      ...scenario.steps.map(({ role, detail }) => role + ' — ' + detail),
      scenario.outcome.desc,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      onNotify('已复制完整推演步骤');
    } catch {
      onNotify('复制失败，可在下方逐项查看步骤');
      select(4);
    }
  }
  return (
    <section className="chapter ink playground" id="robot-lab">
      <div className="spread">
        <div className="slug">
          03 / INTERACTION <span>机器人游乐场</span>
        </div>
        <div className="play-title">
          <h2 className="display">
            PLAYGROUND<span>.</span>
          </h2>
          <div className="modes">
            {modes.map((m, i) => (
              <button
                aria-pressed={mode === i}
                key={m}
                onClick={() => {
                  setMode(i);
                  play(false);
                  select(-1);
                  soundEngine.click();
                }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <div className="play-grid">
          <div className="models" data-cad-box="">
            {mode === 0 ? (
              <LazyStage
                action={robotAction}
                mood={robotMood}
                onActionChange={onActionChange}
                onMoodChange={onMoodChange}
              />
            ) : mode === 1 ? (
              <div className="core-stage">
                <img alt="机械核心概念模型" src={parts ? './models/parts.webp' : './models/core.webp'} />
                <button className="ghost" onClick={() => split(!parts)}>
                  {parts ? '重新组装' : '拆解模型'}
                  <ArrowRight size={18} />
                </button>
              </div>
            ) : mode === 2 ? (
              <div className="spline-stage">
                <StageBoundary>
                  <Suspense fallback={<p>正在加载模型…</p>}>
                    <SplineScene scene="./models/robot.splinecode" />
                  </Suspense>
                </StageBoundary>
                <p>移动指针，让机器人跟随视线</p>
              </div>
            ) : (
              <PrecisionCadInstrument />
            )}
          </div>
          <div className="script">
            <small>AGENT SIMULATION　/　预设场景推演</small>
            <h3>四个角色，一次协作。</h3>
            <div className="scenario">
              {names.map((n, i) => (
                <button
                  key={n}
                  aria-pressed={index === i}
                  onClick={() => {
                    choose(i);
                    play(false);
                    select(-1);
                    onActionChange(SQUAD_SCENARIOS[i].robotAction);
                    onMoodChange('Neutral');
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            <p>{scenario.frontDesc}</p>
            {scenario.steps.map((s, i) => (
              <button
                key={s.role}
                className="step"
                aria-pressed={step === i}
                onClick={() => {
                  play(false);
                  focus(i);
                }}
              >
                <small>0{i + 1}</small>
                <b>{s.role}</b>
                <ArrowRight size={17} />
                {step === i && <span>{s.detail}</span>}
              </button>
            ))}
            {step === 4 && (
              <div className="result" role="status">
                {scenario.outcome.desc}
              </div>
            )}
            <div className="run">
              <button
                className="solid"
                onClick={() => {
                  if (running) {
                    play(false);
                    select(-1);
                  } else {
                    setMode(0);
                    focus(0);
                    play(true);
                  }
                }}
              >
                {running ? <RotateCcw size={16} /> : <Play size={16} />}
                {running ? '停止推演' : step === 4 ? '再次推演' : '启动协同推演'}
              </button>
              <button className="ghost" onClick={copy}>
                <Copy size={15} />
                复制步骤
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
