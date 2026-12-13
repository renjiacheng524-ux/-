import { lazy, Suspense, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Box,
  Command,
  Github,
  Layers,
  MapPin,
  Menu,
  Mouse,
  Orbit,
  ScanLine,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PROFILE } from '@/data/portfolio';
import { StageBoundary } from '@/components/StageBoundary';
import './workbench.css';

const SplineScene = lazy(() => import('@/components/ui/splite').then((m) => ({ default: m.SplineScene })));
const links = [
  ['hero', '首页'],
  ['manifesto', '关于我'],
  ['pavilions', '探索方向'],
  ['robot-lab', '互动实验室'],
  ['ai-lab', 'AI Lab'],
  ['roadmap', '成长路线'],
];
const modes = [
  { title: '实体', icon: Box, caption: 'CORE / 01' },
  { title: '拆解', icon: Layers, caption: 'PARTS / 02' },
  { title: '交互', icon: Orbit, caption: 'SPLINE / 03' },
];
const clock = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
function LocalTime() {
  const [time, setTime] = useState(() => clock.format(new Date()));
  useEffect(() => {
    const timer = setInterval(() => setTime(clock.format(new Date())), 1000);
    return () => clearInterval(timer);
  }, []);
  return <time>{time}</time>;
}
function Viewer() {
  const [mode, setMode] = useState(0);
  return (
    <div className="rjc-view">
      <div className="instrument">
        <div className="orbit-ring" aria-hidden="true" />
        <div className="hairline" aria-hidden="true" />
        {mode < 2 ? (
          <img
            className="core-img"
            key={mode}
            fetchPriority="high"
            src={mode === 0 ? './models/core.webp' : './models/parts.webp'}
            alt={mode === 0 ? '机械视觉核心概念模型' : '机械视觉核心分解视图'}
            width={1240}
            height={1240}
          />
        ) : (
          <div className="spline-view">
            <StageBoundary>
              <Suspense fallback={<span>正在加载 3D 模型…</span>}>
                <SplineScene scene="./models/robot.splinecode" />
              </Suspense>
            </StageBoundary>
          </div>
        )}
        <span className="callout top-note">{modes[mode].caption}</span>
        <span className="callout low-note">{mode === 2 ? '移动指针' : 'RJC–01'}</span>
      </div>
      <div role="group" className="switches" aria-label="切换展示模式">
        {modes.map(({ title, icon: Icon }, i) => (
          <button key={title} aria-pressed={mode === i} onClick={() => setMode(i)}>
            <Icon size={15} />
            {title}
          </button>
        ))}
      </div>
    </div>
  );
}
interface HeroProps {
  onOpenCmd: () => void;
  muted: boolean;
  onToggleMute: () => void;
  xrayMode: boolean;
  onToggleXray: () => void;
}
export function HeroCinema({ onOpenCmd, muted, onToggleMute, xrayMode, onToggleXray }: HeroProps) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('hero');
  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section[id]')];
    function update() {
      const active = sections
        .filter((el) => el.getBoundingClientRect().top <= window.innerHeight * 0.34)
        .pop();
      if (active) setCurrent(active.id);
    }
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('keydown', close);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('keydown', close);
    };
  }, []);
  return (
    <>
      <header className="rjc-head">
        <div className="rjc-wrap head-row">
          <a href="#hero" className="wordmark" aria-label="任嘉诚首页" onClick={() => setOpen(false)}>
            <img src="./favicon.svg" width="37" height="37" alt="" />
            RJC
          </a>
          <nav id="primary" className={open ? 'menu-open' : ''} aria-label="主要导航">
            {links.map(([id, name]) => (
              <a
                key={id}
                href={'#' + id}
                aria-current={id === current ? 'location' : undefined}
                onClick={() => setOpen(false)}
              >
                {name}
              </a>
            ))}
          </nav>
          <div className="tools">
            <button
              onClick={onToggleMute}
              title={muted ? '开启音效' : '关闭音效'}
              aria-label={muted ? '开启音效' : '关闭音效'}
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <button
              aria-label="命令面板"
              title="命令面板 Ctrl / ⌘ + K"
              onClick={() => {
                setOpen(false);
                onOpenCmd();
              }}
            >
              <Command size={17} />
            </button>
            <a href="#contact" onClick={() => setOpen(false)}>
              联系我 <ArrowUpRight size={16} />
            </a>
            <button
              className="nav-toggle"
              aria-label="导航菜单"
              aria-expanded={open}
              aria-controls="primary"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <section id="hero" className="rjc-intro" aria-labelledby="me">
        <div className="hero-grid" />
        <div className="rjc-wrap intro-body">
          <div className="intro-text">
            <div className="eyebrow">{PROFILE.englishName}</div>
            <h1 id="me">
              {PROFILE.name}
              <i />
            </h1>
            <h2>
              机械电子工程 <span>×</span> 人工智能
            </h2>
            <p>
              {PROFILE.school} · {PROFILE.major}学生
              <br />
              {PROFILE.role}，探索 AI Agent 与机器人。
            </p>
            <div className="intro-links">
              <a href="#pavilions">
                探索我的方向 <ArrowDown size={18} />
              </a>
              <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
                <Github size={18} /> GitHub <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
          <Viewer />
        </div>
        <div className="rjc-wrap status-bar">
          <div>
            <MapPin size={14} /> 石家庄 <em>/</em> <LocalTime /> <small>UTC+8</small>
          </div>
          <a href="#manifesto">
            <Mouse size={16} /> 向下滚动
          </a>
          <button aria-pressed={xrayMode} onClick={onToggleXray}>
            <ScanLine size={16} /> 蓝图模式 <kbd>X</kbd>
          </button>
        </div>
      </section>
    </>
  );
}
