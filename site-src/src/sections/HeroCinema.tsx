import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Menu, X, Command, ScanLine, Github, Plus } from 'lucide-react';
import { PROFILE } from '@/data/portfolio';
import cover from '../art/cover.webp';

const links = [
  ['hero', '首页'],
  ['pavilions', '实验台'],
  ['ai-lab', 'AI Lab'],
  ['robot-lab', '游乐场'],
  ['manifesto', '关于我'],
];
export function Star() {
  return (
    <svg className="star" viewBox="0 0 100 100" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          d="M50 1V99"
          stroke="currentColor"
          strokeWidth="12.5"
          transform={'rotate(' + i * 30 + ' 50 50)'}
        />
      ))}
    </svg>
  );
}
interface Props {
  onOpenCmd: () => void;
  muted: boolean;
  onToggleMute: () => void;
  xrayMode: boolean;
  onToggleXray: () => void;
}
export function HeroCinema({ onOpenCmd, muted, onToggleMute, xrayMode, onToggleXray }: Props) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('hero');
  useEffect(() => {
    const chapters = Array.from(document.querySelectorAll('main > section[id]'));
    function update() {
      const active = chapters.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.35).pop();
      setCurrent(active?.id ?? 'hero');
    }
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('keydown', close);
    return () => {
      removeEventListener('scroll', update);
      removeEventListener('keydown', close);
    };
  }, []);
  return (
    <>
      <header className="mast">
        <div className="mast-inner spread">
          <a href="#hero" className="brand" onClick={() => setOpen(false)} aria-label="任嘉诚 首页">
            <img src="./favicon.svg" width="39" height="34" alt="" />
            RJC
          </a>
          <nav className={open ? 'opened' : ''} id="nav" aria-label="主要导航">
            {links.map(([key, name]) => (
              <a
                key={key}
                href={'#' + key}
                onClick={() => setOpen(false)}
                aria-current={key === current ? 'location' : undefined}
              >
                {name}
              </a>
            ))}
            <button
              onClick={() => {
                setOpen(false);
                onOpenCmd();
              }}
            >
              命令面板
            </button>
            <button
              onClick={() => {
                setOpen(false);
                onToggleXray();
              }}
            >
              蓝图模式
            </button>
          </nav>
          <div className="tools">
            <button
              className="utilities"
              title="命令面板 Ctrl / ⌘ K"
              aria-label="命令面板"
              onClick={onOpenCmd}
            >
              <Command size={18} />
            </button>
            <button
              className="utilities"
              title="蓝图模式 X"
              aria-label="蓝图模式"
              onClick={onToggleXray}
              aria-pressed={xrayMode}
            >
              <ScanLine size={19} />
            </button>
            <button
              className="audio"
              aria-label={muted ? '打开声音' : '关闭声音'}
              aria-pressed={!muted}
              onClick={onToggleMute}
            >
              {[8, 16, 22, 12, 19, 8].map((v, i) => (
                <i key={i} style={{ height: v, animationDelay: -i * 0.17 + 's' }} />
              ))}
            </button>
            <a href="#contact" onClick={() => setOpen(false)}>
              联系我 <ArrowUpRight size={17} />
            </a>
            <button
              aria-label="导航菜单"
              aria-controls="nav"
              className="toggle"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <section id="hero" className="cover" aria-label="任嘉诚个人主页">
        <div className="art">
          <img fetchPriority="high" alt="橙红装甲的机械人侧像" src={cover} width={1672} height={941} />
        </div>
        <div className="spread cover-page">
          <div className="cover-type">
            <div className="edition">
              <i /> PERSONAL PORTFOLIO <span>/</span> 2026
            </div>
            <h1 className="display">
              <span>
                REN <Star />
              </span>
              <br />
              JIACHENG
            </h1>
            <div className="identity">
              <b>{PROFILE.name}</b>
              <i />
              机械电子工程 <span>×</span> AI
            </div>
            <p>
              {PROFILE.school} · {PROFILE.role}
            </p>
            <div className="primary">
              <a className="solid" href="#pavilions">
                进入实验台 <ArrowDownRight size={21} />
              </a>
              <a className="github" href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
                <Github size={20} />
                GitHub
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
          <div className="coordinates">
            <div className="barcode" />
            38.07° N　114.51° E <span> / </span> SHIJIAZHUANG, CN
          </div>
        </div>
        <a className="hotspot" href="#robot-lab" aria-label="进入机器人游乐场">
          <Plus />
          <span>3D PLAYGROUND ↗</span>
        </a>
      </section>
      <div className="tape" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <div key={i}>
            {['MECHATRONICS', 'AI AGENTS', 'ROBOTICS', 'MACHINE VISION', 'SOLIDWORKS', 'ROS 2', 'STM32'].map(
              (v) => (
                <span key={v}>
                  {v} <Star />
                </span>
              ),
            )}
          </div>
        ))}
      </div>
    </>
  );
}
