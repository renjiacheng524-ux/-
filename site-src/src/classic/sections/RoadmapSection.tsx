import { ArrowUpRight } from 'lucide-react';
import { Timeline } from '@/components/ui/timeline';
import { REPO_STEPS } from '@/data/portfolio';
import { soundEngine } from '@/classic/lib/sound';

export function RoadmapSection() {
  const timelineData = [
    {
      title: '大一 · 打地基',
      content: (
        <div
          data-cad-box=""
          data-cad-tag="STAGE-01 // CURRENT"
          className="relative rounded-3xl border border-white/[0.09] bg-[#111114] p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-[#E85D2A]/45 bg-[#E85D2A]/12 px-3 py-0.5 font-mono text-[11px] font-semibold text-[#E85D2A]">
              CURRENT STAGE · 第 1 站
            </span>
            <span className="font-mono text-xs text-[#5C5B57]">01 / 04</span>
          </div>
          <h4 className="mt-3 font-display text-xl font-bold text-[#E8E6E1] sm:text-2xl">
            稳住专业基本盘，点亮 AI 社团火种
          </h4>
          <p className="mt-2.5 text-sm leading-relaxed text-[#9A9893]">
            在石家庄铁道大学认真修习数学、制图与机械基础课，同时从零建立石铁大 AI Lab，跑通 Python 与机器视觉入门，画下第一批 SolidWorks 零件。
          </p>
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {REPO_STEPS.filter((r) => r.dir === '05-machine-vision' || r.dir === '01-solidworks').map((repo) => (
              <a
                key={repo.dir}
                href={repo.href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="查看仓库"
                onClick={() => soundEngine.click()}
                className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#18181C] p-4 hover:border-[#E85D2A]/60 hover:bg-[#1E1E24] transition-colors"
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-[#E85D2A] font-semibold">
                  <span>{repo.step}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#5C5B57] group-hover:text-[#E85D2A]" />
                </div>
                <div className="mt-2 font-mono text-xs font-semibold text-[#E8E6E1]">{repo.dir}</div>
                <p className="mt-1 text-xs text-[#9A9893]">{repo.desc}</p>
              </a>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: '大二 · 机电合流',
      content: (
        <div
          data-cad-box=""
          data-cad-tag="STAGE-02 // CONTROL"
          className="relative rounded-3xl border border-white/[0.09] bg-[#111114] p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-white/12 bg-[#18181C] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#D4D2CD]">
              EMBEDDED &amp; CONTROL · 第 2 站
            </span>
            <span className="font-mono text-xs text-[#5C5B57]">02 / 04</span>
          </div>
          <h4 className="mt-3 font-display text-xl font-bold text-[#E8E6E1] sm:text-2xl">
            让代码直接驱动控制器与关节
          </h4>
          <p className="mt-2.5 text-sm leading-relaxed text-[#9A9893]">
            深入单片机、电机控制与工业总线，将大一的软件与机械基础合并，跑通底层硬件闭环与机器人通讯框架。
          </p>
          <div className="mt-5 grid grid-cols-1 gap-2.5">
            {REPO_STEPS.filter((r) => ['03-stm32-c', '04-ros2', '02-plc-siemens'].includes(r.dir)).map((repo) => (
              <a
                key={repo.dir}
                href={repo.href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="查看仓库"
                onClick={() => soundEngine.click()}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#18181C] px-4 py-3 hover:border-[#E85D2A]/60 hover:bg-[#1E1E24] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#E85D2A]">{repo.step}</span>
                    <code className="font-mono text-xs font-semibold text-[#E8E6E1]">{repo.dir}</code>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#9A9893]">{repo.desc}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#5C5B57] group-hover:text-[#E85D2A]" />
              </a>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: '大三 · 代表作品',
      content: (
        <div
          data-cad-box=""
          data-cad-tag="STAGE-03 // EMBODIED"
          className="relative rounded-3xl border border-white/[0.09] bg-[#111114] p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-white/12 bg-[#18181C] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#D4D2CD]">
              EMBODIED AI · 第 3 站
            </span>
            <span className="font-mono text-xs text-[#5C5B57]">03 / 04</span>
          </div>
          <h4 className="mt-3 font-display text-xl font-bold text-[#E8E6E1] sm:text-2xl">
            把多学科拼装成会思考的实体系统
          </h4>
          <p className="mt-2.5 text-sm leading-relaxed text-[#9A9893]">
            组合视觉感知、嵌入式控制、ROS 2 调度与 AI Agent 语义决策，做出真正能感知环境、执行动作并稳定复现的机电融合作品，并把工程模板沉淀到石铁大 AI Lab。
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['视觉识别 + STM32 执行', 'ROS 2 调度', 'AI Agent 语义决策'].map((tag) => (
              <span key={tag} className="rounded-md border border-white/10 bg-[#18181C] px-2.5 py-1 font-mono text-[11px] text-[#D4D2CD]">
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
        <div
          data-cad-box=""
          data-cad-tag="STAGE-04 // HORIZON"
          className="relative rounded-3xl border border-white/[0.09] bg-[#111114] p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-white/12 bg-[#18181C] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#D4D2CD]">
              NEXT CHAPTER · 第 4 站
            </span>
            <span className="font-mono text-xs text-[#5C5B57]">04 / 04</span>
          </div>
          <h4 className="mt-3 font-display text-xl font-bold text-[#E8E6E1] sm:text-2xl">
            用真实作品连接更广阔的世界
          </h4>
          <p className="mt-2.5 text-sm leading-relaxed text-[#9A9893]">
            完成机械电子工程系统化训练，带着清晰的技术栈、开源仓库积累与带队实践，向智能制造与具身智能工程继续出发。
          </p>
        </div>
      ),
    },
  ];

  return (
    <section
      id="roadmap"
      className="relative border-b border-white/[0.08] bg-[#0C0C10] text-[#E8E6E1]"
      aria-labelledby="roadmapHeading"
    >
      <Timeline
        data={timelineData}
        heading={
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#E85D2A] uppercase font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A]" />
              <span>05 / GROWTH &amp; REPOS · ACETERNITY TIMELINE</span>
            </div>
            <h2 id="roadmapHeading" className="mt-3 font-display text-3xl font-bold tracking-tight text-[#E8E6E1] sm:text-5xl">
              大学四年成长路线与实操目录
            </h2>
          </div>
        }
        subheading={
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9A9893] sm:text-base">
            直连仓库 <code className="rounded border border-white/15 bg-[#18181C] px-1.5 py-0.5 font-mono text-xs font-semibold text-[#E85D2A]">ROADMAP.md</code> 中的五个真实练习目录，记录每一步从仿真到实物的推进轨迹。
          </p>
        }
      />
    </section>
  );
}
