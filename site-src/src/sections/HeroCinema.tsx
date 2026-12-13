import { useState, useEffect, useRef } from 'react';
import {
  Ticket,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Github,
  Menu,
  MapPin,
  VolumeX,
} from 'lucide-react';
import { PROFILE } from '@/data/portfolio';
import { TicketDialog, stops } from '@/rail/Ticket';
import train from '../rail/train.webp';
import mobile from '../rail/vertical.webp';
import theme from '../rail/express.mp3';
import { soundEngine } from '@/lib/sound';
import '../rail/rail.css';
import { EditionLink } from '@/components/EditionLink';

const KEY = 'rjc-express-v1';
function storedStamps(): number[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(saved)) return [0, ...[1, 2, 3, 4, 5].filter((i) => saved.includes(i))];
  } catch {}
  return [0];
}
function Clock() {
  const now = () =>
    new Date().toLocaleTimeString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
  const [time, update] = useState(now);
  useEffect(() => {
    const id = setInterval(() => update(now()), 10000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="time">
      <MapPin size={15} />
      石家庄 <time>{time}</time>
    </span>
  );
}
function Starfield() {
  return (
    <div className="starfield" aria-hidden="true">
      {Array.from({ length: 64 }, (_, i) => (
        <i
          key={i}
          style={{
            left: (((i + 7) * 61.28) % 99) + '%',
            top: ((i * i * 13.58 + 1) % 71) + '%',
            animationDelay: -(i % 13) * 0.46 + 's',
            animationDuration: 3 + (i % 5) + 's',
          }}
        />
      ))}
      <b />
      <b />
    </div>
  );
}

function Route({ index, visited }: { index: number; visited: number[] }) {
  return (
    <nav className="journey" aria-label="沿途车站">
      <a className="hop" aria-label="上一站" href={'#' + stops[(index + 5) % 6][0]}>
        <ChevronLeft size={21} />
      </a>
      <div className="line">
        <div className="track">
          <i style={{ width: index * 20 + '%' }} />
        </div>
        {stops.map(([id, label], i) => (
          <a
            href={'#' + id}
            key={id}
            className={visited.includes(i) ? 'punched' : ''}
            aria-current={index === i ? 'location' : undefined}
          >
            <i />
            {label}
          </a>
        ))}
      </div>
      <a className="hop" aria-label="下一站" href={'#' + stops[(index + 1) % 6][0]}>
        <ChevronRight size={21} />
      </a>
    </nav>
  );
}
type Props = {
  onOpenCmd: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onNotify: (text: string) => void;
};
export function HeroCinema({ onOpenCmd, muted, onToggleMute, onNotify }: Props) {
  const [current, pick] = useState(0),
    [visited, remember] = useState(storedStamps);
  const [pass, ticket] = useState(false),
    [away, setAway] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const positions = stops.map(([id]) => document.getElementById(id)!);
    const update = () => {
      const active = positions.reduce(
        (active, el, i) => (el.getBoundingClientRect().top <= innerHeight * 0.4 ? i : active),
        0,
      );
      pick(active);
      setAway(scrollY > 70);
    };
    const open = () => ticket(true);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('rjc:ticket', open);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('rjc:ticket', open);
    };
  }, []);
  useEffect(() => {
    if (visited.includes(current)) return;
    const id = setTimeout(() => {
      const next = [...visited, current];
      remember(next);
      soundEngine.stamp();
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
    }, 500);
    return () => clearTimeout(id);
  }, [current, visited]);
  useEffect(() => {
    const el = audio.current!;
    el.volume = 0.55;
    if (muted) el.pause();
    else
      void el.play().catch(() => {
        if (!el.paused || !soundEngine.isMuted()) onNotify('配乐暂时无法播放，可重新打开声音');
      });
  }, [muted, onNotify]);
  return (
    <>
      <header className={'station-head' + (away ? ' away' : '')}>
        <div className="station-brand">
          <a href="#hero" aria-label="嘉诚号始发站">
            <img src="./express.svg" alt="" />
            嘉诚号
          </a>
          <span>RJC EXPRESS</span>
        </div>
        <div className="rail-tools">
          <Clock />
          <EditionLink to="classic" />
          <audio ref={audio} preload="none" src={theme} loop />
          <button
            onClick={onToggleMute}
            className="rail-sound"
            aria-label={muted ? '播放配乐' : '暂停配乐'}
            aria-pressed={!muted}
            title={muted ? '播放配乐' : '暂停配乐'}
          >
            {muted ? (
              <VolumeX size={21} />
            ) : (
              <span>
                {[8, 16, 22, 13, 19, 8].map((h, i) => (
                  <i key={i} style={{ height: h, animationDelay: -i * 0.13 + 's' }} />
                ))}
              </span>
            )}
          </button>
          <button aria-label="我的车票" className="show-pass" onClick={() => ticket(true)}>
            <Ticket size={18} />
            <span>我的车票</span>
            <small key={visited.length}>{visited.length}/6</small>
          </button>
          <button title="命令菜单 · Ctrl / ⌘ K" aria-label="命令菜单" onClick={onOpenCmd}>
            <Menu size={22} />
          </button>
        </div>
      </header>
      <section className="departure" id="hero" aria-label="嘉诚号始发站">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={mobile} />
          <img src={train} alt="橘红色列车驶过暮色中的山城，一头鲸游过云海" fetchPriority="high" />
        </picture>
        <Starfield />
        <div className="departure-copy">
          <div className="roman">
            <i /> REN JIACHENG{' '}
          </div>
          <h1>任嘉诚</h1>
          <p>
            {PROFILE.school} · 机械电子工程
            <br />
            {PROFILE.role}
          </p>
          <div className="entry-actions">
            <a className="boarding" href="#pavilions" onClick={() => soundEngine.click()}>
              开始旅程 <ArrowRight size={20} />
            </a>
            <a className="git-rail" href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
              <Github size={19} /> GitHub <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </section>
      <Route index={current} visited={visited} />
      {pass && <TicketDialog close={() => ticket(false)} visited={visited} />}
    </>
  );
}
