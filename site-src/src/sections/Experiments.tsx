import { useState, type PointerEvent } from 'react';
import { ArrowUpRight, RotateCcw, ArrowRight, Move, Send, Power, CircleStop, Box } from 'lucide-react';
import { REPO_STEPS } from '@/data/portfolio';
import { soundEngine } from '@/lib/sound';

function Vision() {
  const [pos, set] = useState([100, 200]);
  const [drag, toggle] = useState(false);
  function place(e: PointerEvent<SVGSVGElement>) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
    set([p.x, p.y].map((v) => Math.max(42, Math.min(358, Math.round(v)))));
  }
  const [x, y] = pos;
  return (
    <>
      <svg
        viewBox="0 0 400 400"
        className="vision"
        role="img"
        aria-label="移动红点以更新坐标"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          toggle(true);
          place(e);
        }}
        onPointerMove={(e) => {
          if (drag) place(e);
        }}
        onLostPointerCapture={() => toggle(false)}
      >
        <defs>
          {['#ff3514', '#8fd943', '#376aff'].map((c, i) => (
            <radialGradient key={c} id={'ball' + i} cx=".29" cy=".19" r=".88">
              <stop stopColor="white" />
              <stop offset=".28" stopColor={c} />
              <stop offset=".65" stopColor={c} />
              <stop offset=".9" stopColor={['#921803', '#265623', '#172996'][i]} />
              <stop offset="1" stopColor={c} />
            </radialGradient>
          ))}
        </defs>
        <path d={'M0 ' + y + 'H400M' + x + ' 0V400'} stroke="#ff491d" strokeDasharray="3 3" />
        <circle cx="300" cy="200" r="40" fill="url(#ball2)" />
        <circle cx="200" cy="200" r="40" fill="url(#ball1)" />
        <g transform={'translate(' + x + ' ' + y + ')'}>
          <circle r="40" fill="url(#ball0)" />
          <circle r="46" stroke="#ff5623" fill="none" />
          <path
            d="M-48 -33V-48H-33 M33 -48H48V-33 M48 33V48H33 M-33 48H-48V33 M-6 0H6M0 -6V6"
            stroke="white"
            strokeWidth="1.2"
            fill="none"
          />
        </g>
      </svg>
      <div className="demo-controls">
        <span>
          <Move size={16} /> X {x} / Y {y}
        </span>
        <button
          onClick={() => set([42 + Math.round(Math.random() * 316), 42 + Math.round(Math.random() * 316)])}
        >
          随机位置
        </button>
        <button aria-label="重置坐标" onClick={() => set([100, 200])}>
          <RotateCcw size={16} />
        </button>
      </div>
    </>
  );
}

function Board() {
  const [on, set] = useState(false);
  return (
    <>
      <div className="pcb">
        <svg viewBox="0 0 480 300" aria-label="单片机示意图" role="img">
          <rect x="22" y="25" width="436" height="250" rx="10" stroke="#8b9497" fill="#202629" />
          {[45, 435].map((x) =>
            [48, 252].map((y) => (
              <circle key={x + '-' + y} cx={x} cy={y} r={8} fill="#050708" stroke="#aaa" />
            )),
          )}
          {Array.from({ length: 18 }, (_, i) => (
            <g key={i}>
              {[55, 245].map((y) => (
                <g key={y}>
                  <circle cx={87 + i * 18} cy={y} r={5} fill="#151515" stroke="#d1af72" strokeWidth="3" />
                  <path
                    stroke="#647376"
                    fill="none"
                    d={
                      'M' +
                      (87 + i * 18) +
                      ' ' +
                      (y === 55 ? 63 : 237) +
                      'v' +
                      (y === 55 ? 15 : -15) +
                      'L' +
                      (190 + i * 6) +
                      ' 150'
                    }
                  />
                </g>
              ))}
            </g>
          ))}
          <rect
            x="181"
            y="91"
            width="118"
            height="118"
            stroke="#9ca4a4"
            strokeWidth="13"
            strokeDasharray="3 3"
          />
          <rect x="187" y="97" width="106" height="106" fill="#111214" />
          <text x="204" y="155" fontSize="19" fill="#aeaeae">
            STM32
          </text>
          <circle
            cx="385"
            cy="150"
            r="19"
            fill={on ? '#ff4d16' : '#4a312a'}
            stroke="#a78576"
            style={{ filter: on ? 'drop-shadow(0 0 24px #ff4c10) drop-shadow(0 0 7px #ff3000)' : 'none' }}
          />
          <rect x="75" y="126" width="48" height="48" rx="3" fill="#a8a7a3" />
          <circle cx="99" cy="150" r="19" fill="#101112" />
          <g fontSize="14" fill="#eee">
            <text x="83" y="199">
              PC13
            </text>
            <text x="371" y="199">
              PA5
            </text>
          </g>
        </svg>
      </div>
      <div className="demo-controls">
        <span>LED / {on ? 'ON' : 'OFF'}</span>
        <button
          aria-pressed={on}
          onClick={() => {
            soundEngine.relay(!on);
            set(!on);
          }}
        >
          <Power size={16} />
          按下 PC13
        </button>
      </div>
    </>
  );
}

function Topics() {
  const [n, set] = useState(0);
  return (
    <>
      <div className="topics">
        <span>Publisher</span>
        <i>{n > 0 && <b key={n} />}</i>
        <span>Subscriber</span>
        <p>/chatter</p>
      </div>
      <div className="demo-controls">
        <span role="status">{n === 0 ? '等待消息' : 'Hello ROS 2 / ' + n}</span>
        <button
          onClick={() => {
            soundEngine.click();
            set(n + 1);
          }}
        >
          <Send size={15} />
          发布消息
        </button>
      </div>
    </>
  );
}

function Motor() {
  const [run, set] = useState(false);
  return (
    <>
      <div className="rotor" data-running={run}>
        <svg viewBox="-150 -150 300 300">
          <circle r="146" fill="none" stroke="#696a6c" strokeDasharray="2 5.644" />
          <circle r="128" fill="#171719" stroke="#68676a" />
          <g>
            {Array.from({ length: 6 }, (_, n) => (
              <path
                key={n}
                d="M-9 -24C-36 -76 -13 -118 30 -111L55 -91Q6 -79 10 -24Z"
                fill="#dddcd6"
                transform={'rotate(' + n * 60 + ')'}
              />
            ))}
          </g>
          <circle r="32" fill={run ? '#ff491d' : '#444'} stroke="#ddd" />
          <circle r="9" fill="#151515" />
        </svg>
      </div>
      <div className="demo-controls">
        <span>Q0.0 / {run ? '1' : '0'}</span>
        <button disabled={run} onClick={() => set(true)}>
          <Power size={16} />
          启动
        </button>
        <button disabled={!run} onClick={() => set(false)}>
          <CircleStop size={16} />
          停止
        </button>
      </div>
    </>
  );
}

function Bracket() {
  const [side, set] = useState(false);
  return (
    <>
      <svg className="bracket" viewBox="0 0 500 300" role="img" aria-label="L 形安装支架投影">
        <g fill="#d8d8d2" stroke="#fff" strokeWidth="1.5">
          {side ? (
            <path d="M50 58H70V238H450V258H50Z" />
          ) : (
            <>
              <rect x="50" y="30" width="400" height="240" rx="4" />
              <rect x="50" y="30" width="20" height="240" fill="#888" />
              {[90, 410].map((x) =>
                [70, 230].map((y) => (
                  <circle key={x + y} cx={x} cy={y} r="12" fill="#191919" stroke="#191919" />
                )),
              )}
            </>
          )}
        </g>
        <g fill="#ff6231" fontSize="17">
          <text x="228" y={side ? 281 : 293}>
            100
          </text>
          <text x="460" y="158">
            {side ? '50' : '60'}
          </text>
          <text x="80" y="18">
            {side ? 't = 5' : '4 × Ø6'} mm
          </text>
        </g>
      </svg>
      <div className="demo-controls">
        <span>t = 5 mm</span>
        <button onClick={() => set(!side)}>
          <Box size={16} />
          {side ? '查看俯视图' : '查看侧视图'}
        </button>
      </div>
    </>
  );
}

const experiments = [
  [
    '颜色追踪',
    'Python / OpenCV',
    '把红点拖到任意位置，观察它在 400 × 400 画布上的坐标。原练习用 HSV 阈值从三个圆里找出红色，这里用浏览器模拟定位结果。',
    Vision,
  ],
  [
    '按键点灯',
    'STM32 / C',
    '按一下 PC13，PA5 上的 LED 就翻转一次。再按一次，看输出如何随按键的下降沿变化。',
    Board,
  ],
  [
    '节点通信',
    'ROS 2',
    '在左侧节点发布一条消息，通过 /chatter 话题送到订阅节点。消息编号记录了这次会话的发送次数。',
    Topics,
  ],
  [
    '电机起停',
    'Siemens PLC',
    '按下启动，电机保持转动。只有出现停止信号，输出 Q0.0 才会复位。这就是自锁逻辑的一个例子。',
    Motor,
  ],
  [
    '安装支架',
    'SolidWorks',
    '同一个 L 形支架，俯视图能读出孔位，侧视图能看清板厚和立板高度。切换投影，对照两张图看看。',
    Bracket,
  ],
] as const;

export function Experiments() {
  const [idx, choose] = useState(0);
  const [name, tool, copy, Demo] = experiments[idx];
  return (
    <section className="ink chapter" id="pavilions">
      <div className="spread">
        <div className="slug">
          01 / FIELD TESTS <span>互动练习</span>
        </div>
        <div className="tests">
          <div className="test-list">
            <h2 className="display">
              TEST BENCH<span>.</span>
            </h2>
            {experiments.map(([title, lang], i) => (
              <button
                key={title}
                aria-pressed={idx === i}
                onClick={() => {
                  choose(i);
                  soundEngine.click();
                }}
              >
                <small>0{i + 1}</small>
                <strong>{title}</strong>
                <em>{lang}</em>
                <ArrowRight size={20} />
              </button>
            ))}
          </div>
          <div className="demo" data-cad-box="">
            <div className="demo-label">
              FIG. 0{idx + 1} &nbsp; / &nbsp; {tool}
              <span>网页模拟</span>
            </div>
            <Demo />
          </div>
          <div className="details">
            <p>{copy}</p>
            <a href={REPO_STEPS[idx].href} target="_blank" rel="noreferrer">
              查看{name}练习 <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
