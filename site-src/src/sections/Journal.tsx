import { useState, useEffect } from 'react';
import { ArrowUp, ArrowUpRight, Plus, Copy, Phone, PartyPopper, Ticket } from 'lucide-react';
import confetti from 'canvas-confetti';
import { PROFILE, PAVILIONS } from '@/data/portfolio';
import arrival from '../rail/letter.webp';
import room from '../art/campus.webp';
import { soundEngine } from '@/lib/sound';

export function Campus() {
  const [cheered, cheer] = useState(false);
  function celebrate() {
    cheer(true);
    soundEngine.stamp();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      void confetti({
        colors: ['#fdb459', '#345888', '#d5724b'],
        particleCount: 110,
        spread: 100,
        origin: { y: 0.68 },
      });
  }
  return (
    <section className="chapter campus" id="ai-lab">
      <div className="spread">
        <div className="slug">
          02　/　CAMPUS <span>石铁大 AI Lab</span>
        </div>
        <div className="campus-grid">
          <div className="campus-title">
            <h2 className="display">同路人</h2>
            <h3>石铁大 AI Lab</h3>
            <p>
              大一开学后，我在石家庄铁道大学发起了 AI
              Lab。有人想试试大模型，有人想自己装一辆小车。我们把大家叫到一起，办技术分享，也一起动手做实验。
            </p>
            <button className="under" onClick={celebrate}>
              <PartyPopper size={18} />
              {cheered ? '谢谢你，再放一次！' : '给社团撒花'}
            </button>
          </div>
          <figure>
            <img
              src={room}
              loading="lazy"
              alt="社团伙伴围着机器小车和电脑一起调试的场景"
              width="1672"
              height="941"
            />
            <figcaption>FIG. 06　/　校园工坊 · 概念插画</figcaption>
          </figure>
        </div>
        <div className="stats">
          <div>
            <b>
              120<span>+</span>
            </b>
            <p>
              社团成员<small>MEMBERS</small>
            </p>
          </div>
          <div>
            <b>03</b>
            <p>
              协作部门<small>人力部 · AI 活动部 · AI 媒体部</small>
            </p>
          </div>
          <div>
            <b>03</b>
            <p>
              技术方向<small>大模型 · 机器视觉 · 机器人</small>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const plan = [
  [
    '大一',
    '打好基础',
    '学习数学、机械制图和 Python。从 OpenCV 找红点、SolidWorks 画支架开始，和社团的伙伴交换练习心得。',
  ],
  [
    '大二',
    '让机器动起来',
    '把单片机、电机控制和工业总线串起来，再用 ROS 2 传递消息，尝试让机械结构听懂代码。',
  ],
  [
    '大三',
    '搭建完整系统',
    '计划把视觉、STM32 和 ROS 2 用在同一个项目里。比如做一台能看懂物料、自动分拣的小车。',
  ],
  ['大四', '交出自己的作品', '把机电系统做成别人能复现的作品，整理图纸和代码，继续探索智能制造与具身智能。'],
];

export function Profile() {
  const [year, show] = useState(0);
  return (
    <section className="chapter profile" id="manifesto">
      <div className="spread">
        <div className="slug">
          04　/　JOURNAL <span>关于我</span>
        </div>
        <div className="bio">
          <div>
            <h2 className="display">随身笔记</h2>
            <h3>你好，我是任嘉诚。</h3>
            <p>
              我在石家庄铁道大学读机械电子工程，现在大一。画图时，我会琢磨一个孔该开在哪里。写代码时，我想知道摄像头看到的那个点，怎么才能让机械臂准确地停在那里。
            </p>
            <p>
              课余时间，我和 AI Lab 的同学一起试用大模型和智能体，也写 Python
              脚本整理报名表。这是我最近的五组笔记。
            </p>
          </div>
          <div className="notes">
            {PAVILIONS.map((item) => (
              <details key={item.id} name="notes">
                <summary>
                  <small>/{item.index}</small>
                  {item.title}
                  <Plus />
                </summary>
                <div>
                  <strong>{item.lead}</strong>
                  {item.body.map((l) => (
                    <p key={l}>{l}</p>
                  ))}
                  <p>{item.practice}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
        <div id="roadmap" className="road">
          <div>
            <h3>四年计划</h3>
            <div className="years">
              {plan.map(([title], i) => (
                <button key={title} onClick={() => show(i)} aria-pressed={i === year}>
                  {title}
                </button>
              ))}
            </div>
          </div>
          <div key={year} aria-live="polite">
            <small>
              {year === 0 ? '现在' : '计划'} / 0{year + 1}
            </small>
            <h4>{plan[year][1]}</h4>
            <p>{plan[year][2]}</p>
          </div>
          <a
            href={PROFILE.repoUrl + '/blob/main/ROADMAP.md'}
            target="_blank"
            rel="noreferrer"
            className="under"
          >
            学习路线 <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}

function Time() {
  const current = () => new Date().toLocaleTimeString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false });
  const [time, setTime] = useState(current);
  useEffect(() => {
    const tick = setInterval(() => setTime(current()), 1000);
    return () => clearInterval(tick);
  }, []);
  return <time>{time} UTC+8</time>;
}
export function Footer({ onNotify }: { onNotify: (v: string) => void }) {
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      onNotify('已复制 ' + value);
      soundEngine.click();
    } catch {
      onNotify('请手动复制 ' + value);
    }
  }
  return (
    <section id="contact" className="contact chapter">
      <img className="letter-art" src={arrival} loading="lazy" alt="晚霞下的站台和一只红色邮筒" />
      <div className="spread">
        <div className="slug">
          05　/　LAST STOP <span>终点站</span>
        </div>
        <div className="talk">
          <h2 className="display">下一站，见面。</h2>
          <p>想一起做点什么，或是聊聊这趟旅程？</p>
        </div>
        <div className="connections">
          <button onClick={() => copy(PROFILE.wechat)}>
            微信　{PROFILE.wechat}
            <Copy />
          </button>
          <div>
            <a href={'tel:' + PROFILE.phone}>
              <Phone size={18} />
              {PROFILE.phone}
            </a>
            <button aria-label="复制手机号" onClick={() => copy(PROFILE.phone)}>
              <Copy />
            </button>
          </div>
          <div>
            <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight />
            </a>
            <button aria-label="复制 GitHub 链接" onClick={() => copy(PROFILE.githubUrl)}>
              <Copy />
            </button>
          </div>
        </div>
        <button className="boarding" onClick={() => window.dispatchEvent(new Event('rjc:ticket'))}>
          <Ticket size={19} />
          领取纪念车票
        </button>
        <footer>
          <span>© 2026 REN JIACHENG</span>
          <Time />
          <a href="#hero">
            回到顶部 <ArrowUp size={17} />
          </a>
        </footer>
      </div>
    </section>
  );
}
