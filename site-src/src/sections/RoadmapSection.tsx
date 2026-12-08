import { ArrowUpRight } from 'lucide-react';
import { Timeline } from '@/components/ui/timeline';
import { REPO_STEPS } from '@/data/portfolio';

export function RoadmapSection() {
  const timelineData = [
    {
      title: '大一 · 打地基',
      content: (
        <div className="rounded-3xl border border-white/10 bg-[#0D0D12] p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-md border border-[#FF5A26]/40 bg-[#FF5A26]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#FF8C5A]">
              CURRENT STAGE · 第 1 站
            </span>
            <span className="font-mono text-xs text-neutral-500">01 / 04</span>
          </div>
          <h4 className="mt-3 font-display text-xl font-bold text-white sm:text-2xl">
            稳住专业基本盘，点亮 AI 社团火种
          </h4>
          <p className="mt-2.5 text-sm leading-relaxed text-neutral-300">
            在石家庄铁道大学认真修习数学、制图与机械基础课，同时从零建立石铁大 AI Lab，跑通 Python 与机器视觉入门，画下第一批 SolidWorks 零件。
          </p>
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {REPO_STEPS.filter((r) => r.dir === '05-machine-vision' || r.dir === '01-solidworks').map((repo) => (
              <a
                key={repo.dir}
                href={repo.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 hover:border-[#FF5A26]/50 transition-colors"
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-[#FF8C5A]">
                  <span>{repo.step}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 group-hover:text-[#FF8C5A]" />
                </div>
                <div className="mt-2 font-mono text-xs font-semibold text-white">{repo.dir}</div>
                <p className="mt-1 text-xs text-neutral-400">{repo.desc}</p>
              </a>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: '大二 · 机电合流',
      content: (
        <div className="rounded-3xl border border-white/10 bg-[#0D0D12] p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-neutral-300">
              EMBEDDED &amp; CONTROL · 第 2 站
            </span>
            <span className="font-mono text-xs text-neutral-500">02 / 04</span>
          </div>
          <h4 className="mt-3 font-display text-xl font-bold text-white sm:text-2xl">
            让代码直接驱动控制器与关节
          </h4>
          <p className="mt-2.5 text-sm leading-relaxed text-neutral-300">
            深入单片机、电机控制与工业总线，将大一的软件与机械基础合并，跑通底层硬件闭环与机器人通讯框架。
          </p>
          <div className="mt-5 grid grid-cols-1 gap-2.5">
            {REPO_STEPS.filter((r) => ['03-stm32-c', '04-ros2', '02-plc-siemens'].includes(r.dir)).map((repo) => (
              <a
                key={repo.dir}
                href={repo.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 hover:border-[#FF5A26]/50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[#FF8C5A]">{repo.step}</span>
                    <code className="font-mono text-xs font-semibold text-white">{repo.dir}</code>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-neutral-400">{repo.desc}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-400 group-hover:text-[#FF8C5A]" />
              </a>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: '大三 · 代表作品',
      content: (
        <div className="rounded-3xl border border-white/10 bg-[#0D0D12] p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-neutral-300">
              EMBODIED AI · 第 3 站
            </span>
            <span className="font-mono text-xs text-neutral-500">03 / 04</span>
          </div>
          <h4 className="mt-3 font-display text-xl font-bold text-white sm:text-2xl">
            把多学科拼装成会思考的实体系统
          </h4>
          <p className="mt-2.5 text-sm leading-relaxed text-neutral-300">
            组合视觉感知、嵌入式控制、ROS 2 调度与 AI Agent 语义决策，做出真正能感知环境、执行动作并稳定复现的机电融合作品，并把工程模板沉淀到石铁大 AI Lab。
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['视觉识别 + STM32 执行', 'ROS 2 调度', 'AI Agent 语义决策'].map((tag) => (
              <span key={tag} className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-neutral-300">
                {tag}
              </span>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: '大四 · 下一站',
      content: (
        <div className="rounded-3xl border border-white/10 bg-[#0D0D12] p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-neutral-300">
              NEXT CHAPTER · 第 4 站
            </span>
            <span className="font-mono text-xs text-neutral-500">04 / 04</span>
          </div>
          <h4 className="mt-3 font-display text-xl font-bold text-white sm:text-2xl">
            用真实作品连接更广阔的世界
          </h4>
          <p className="mt-2.5 text-sm leading-relaxed text-neutral-300">
            完成机械电子工程系统化训练，带着清晰的技术栈、开源仓库积累与带队实践，向智能制造与具身智能工程继续出发。
          </p>
        </div>
      ),
    },
  ];

  return (
    <section id="roadmap" className="relative border-b border-white/10 bg-[#07070A]" aria-labelledby="roadmapHeading">
      <Timeline
        data={timelineData}
        heading={
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#FF5A26] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A26]" />
              <span>05 / GROWTH &amp; REPOS · ACETERNITY TIMELINE</span>
            </div>
            <h2 id="roadmapHeading" className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              大学四年成长路线与实操目录
            </h2>
          </div>
        }
        subheading={
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            直连仓库 <code className="font-mono text-neutral-200">ROADMAP.md</code> 中的五个真实练习目录，记录每一步从仿真到实物的推进轨迹。
          </p>
        }
      />
    </section>
  );
}
