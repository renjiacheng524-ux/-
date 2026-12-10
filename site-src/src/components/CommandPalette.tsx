import { useEffect, useState } from 'react';
import { Command, Search, X } from 'lucide-react';
import { PROFILE } from '@/data/portfolio';
import type { RobotAction } from '@/components/RobotExpressiveStage';

interface CmdAction {
  title: string;
  hint: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onRobotAction,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  onRobotAction: (a: RobotAction) => void;
  onNotify: (msg: string) => void;
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const jump = (id: string) => {
    onClose();
    window.setTimeout(() => {
      const dest = document.getElementById(id);
      if (!dest) return;
      const lenis = (window as unknown as { __lenis?: { scrollTo: (el: HTMLElement, opts: { offset: number }) => void } }).__lenis;
      if (lenis) lenis.scrollTo(dest, { offset: -72 });
      else dest.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const copy = (val: string, label: string) => {
    onClose();
    navigator.clipboard?.writeText(val).then(
      () => onNotify(`已复制${label}：${val}`),
      () => onNotify(`请手动复制：${val}`),
    );
  };

  const commands: CmdAction[] = [
    { title: '跳转：物理折射 3D 机械核心首屏', hint: '#hero', run: () => jump('hero') },
    { title: '跳转：Three.js 骨骼小人与光束', hint: '#robot-lab', run: () => jump('robot-lab') },
    { title: '3D 骨骼小人：跳舞 (Dance)', hint: 'Three.js', run: () => { jump('robot-lab'); onRobotAction('Dance'); } },
    { title: '3D 骨骼小人：挥手 (Wave)', hint: 'Three.js', run: () => { jump('robot-lab'); onRobotAction('Wave'); } },
    { title: '3D 骨骼小人：点赞 (ThumbsUp)', hint: 'Three.js', run: () => { jump('robot-lab'); onRobotAction('ThumbsUp'); } },
    { title: '跳转：五大探索展馆', hint: '#pavilions', run: () => jump('pavilions') },
    { title: '跳转：石铁大 AI Lab', hint: '#ai-lab', run: () => jump('ai-lab') },
    { title: '跳转：大学四年成长时间轴', hint: '#roadmap', run: () => jump('roadmap') },
    { title: `复制微信号 (${PROFILE.wechat})`, hint: 'WeChat', run: () => copy(PROFILE.wechat, '微信号') },
    { title: `复制手机号 (${PROFILE.phone})`, hint: 'Mobile', run: () => copy(PROFILE.phone, '手机号') },
    { title: '打开 GitHub 仓库', hint: 'GitHub', run: () => { onClose(); window.open(PROFILE.repoUrl, '_blank', 'noopener,noreferrer'); } },
  ];

  const q = query.trim().toLowerCase();
  const filtered = commands.filter((c) => !q || `${c.title} ${c.hint}`.toLowerCase().includes(q));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="探索指令面板"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-[#0D0D12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2 font-mono text-xs text-neutral-400">
            <Command className="h-3.5 w-3.5 text-[#FF5A26]" />
            <span>COMMAND PALETTE</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-[11px] text-neutral-300 hover:text-white"
          >
            <X className="h-3 w-3" /> Esc
          </button>
        </div>

        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-neutral-500" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索章节、触发 3D 小人动作或复制联系方式..."
            className="w-full bg-transparent text-sm text-white placeholder-neutral-500 outline-none"
          />
        </div>

        <div className="max-h-72 overflow-y-auto p-2 space-y-1">
          {filtered.map((cmd) => (
            <button
              key={cmd.title}
              type="button"
              onClick={cmd.run}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-neutral-200 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <span>{cmd.title}</span>
              <span className="font-mono text-[11px] text-neutral-500">{cmd.hint}</span>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="py-6 text-center text-xs text-neutral-500">没有匹配的指令</p>
          )}
        </div>
      </div>
    </div>
  );
}
